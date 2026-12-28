// Data interaktivní mapy: oblasti (vlastní schematická mapa, viewBox 1000×1500), vrstvy a položky.
// Položky jsou v content/map/*.tsv vlastními slovy; zdroje jsou uvedené u každé vrstvy.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIR = path.join(ROOT, 'content/map');

// Oblasti: id: [název, okres, x, y, úroveň] – úroveň 1 okres, 2 město/region, 3 čtvrť/místo.
// Polohy jsou přibližné na vlastní schematické mapě (nejsou z mapy Rockstaru).
export const AREAS = {
  'lummox-county': ['Lummox County', 'lummox', 560, 262, 1],
  'featherstone-islands': ['Featherstone Islands', 'lummox', 400, 50, 2],
  grayson: ['Grayson', 'lummox', 330, 160, 2],
  bonanza: ['Bonanza', 'lummox', 520, 190, 2],
  'macalister-gold-mine': ['MacAlister Gold Mine', 'lummox', 465, 295, 3],
  moreau: ['Moreau', 'lummox', 440, 400, 2],
  'mount-kalaga-national-park': ['Mount Kalaga National Park', 'lummox', 205, 330, 2],
  'south-west-lummox-county': ['South West Lummox County', 'lummox', 120, 440, 3],
  'east-lummox-county': ['East Lummox County', 'lummox', 870, 330, 3],
  'lake-tallaloko': ['Lake Tallaloko', 'lummox', 760, 250, 2],
  'dawson-dam': ['Dawson Dam', 'lummox', 690, 372, 3],
  millport: ['Millport', 'lummox', 630, 440, 2],

  'kelly-county': ['Kelly County', 'kelly', 270, 650, 1],
  'north-kelly-county': ['North Kelly County', 'kelly', 285, 565, 3],
  'manifest-canyon': ['Manifest Canyon', 'kelly', 175, 535, 2],
  frogswater: ['Frogswater', 'kelly', 380, 545, 2],
  'draper-island': ['Draper Island', 'kelly', 36, 585, 2],
  'port-gellhorn': ['Port Gellhorn', 'kelly', 150, 725, 2],
  'wild-hog-point': ['Wild Hog Point', 'kelly', 62, 672, 3],
  'crude-islands': ['Crude Islands', 'kelly', 34, 772, 3],
  sandbars: ['Sandbars', 'kelly', 52, 850, 3],
  ambrosia: ['Ambrosia', 'kelly', 410, 705, 2],
  'emerald-springs': ['Emerald Springs', 'kelly', 330, 795, 2],
  'emerald-river': ['Emerald River', 'kelly', 405, 850, 3],
  'camp-moonflower': ['Camp Moonflower', 'kelly', 455, 820, 3],
  'buckskin-swamp': ['Buckskin Swamp', 'kelly', 215, 870, 2],
  'south-kelly-county': ['South Kelly County', 'kelly', 305, 885, 3],

  'leonard-county': ['Leonard County', 'leonard', 770, 700, 1],
  'lake-leonida': ['Lake Leonida', 'leonard', 612, 650, 2],
  'north-leonard-county': ['North Leonard County', 'leonard', 720, 560, 3],
  'richard-barebone-state-park': ['Richard Barebone State Park', 'leonard', 840, 610, 3],
  'little-hardin-island': ['Little Hardin Island', 'leonard', 975, 640, 3],
  'waning-sands': ['Waning Sands', 'leonard', 895, 760, 2],
  belville: ['Belville', 'leonard', 770, 830, 2],
  'south-leonard-county': ['South Leonard County', 'leonard', 850, 885, 3],
  'vinewood-beach': ['Vinewood Beach', 'leonard', 955, 880, 3],

  'vice-dale-county': ['Vice-Dale County', 'vicedale', 690, 1120, 1],
  'west-vice-dale-county': ['West Vice-Dale County', 'vicedale', 650, 1010, 3],
  'three-toe-lake': ['Three Toe Lake', 'vicedale', 620, 955, 3],
  vcia: ['VCIA', 'vicedale', 705, 1045, 2],
  'la-perle': ['La Perle', 'vicedale', 800, 965, 3],
  'decor-district': ['Decor District', 'vicedale', 848, 985, 3],
  crosstown: ['Crosstown', 'vicedale', 785, 1000, 3],
  stockyard: ['Stockyard', 'vicedale', 852, 1012, 3],
  southside: ['Southside', 'vicedale', 742, 1022, 3],
  'little-cuba': ['Little Cuba', 'vicedale', 772, 1045, 3],
  bayside: ['Bayside', 'vicedale', 872, 1035, 3],
  downtown: ['Downtown', 'vicedale', 838, 1050, 2],
  balsero: ['Balsero', 'vicedale', 732, 1068, 3],
  'panos-plaza': ['Panos Plaza', 'vicedale', 812, 1068, 3],
  salton: ['Salton', 'vicedale', 770, 1092, 3],
  tequesta: ['Tequesta', 'vicedale', 845, 1090, 3],
  'tequesta-retreat': ['Tequesta Retreat', 'vicedale', 872, 1108, 3],
  rockridge: ['Rockridge', 'vicedale', 800, 1122, 3],
  'peacock-bay': ['Peacock Bay', 'vicedale', 832, 1148, 3],
  'peacock-estates': ['Peacock Estates', 'vicedale', 855, 1178, 3],
  hamlet: ['Hamlet', 'vicedale', 705, 1192, 2],
  'south-vice-dale-county': ['South Vice-Dale County', 'vicedale', 765, 1212, 3],
  'rialto-islands': ['Rialto Islands', 'vicedale', 918, 1052, 2],
  'starfish-island': ['Starfish Island', 'vicedale', 946, 1060, 3],
  'catalan-key': ['Catalan Key', 'vicedale', 905, 990, 3],
  'casanova-island': ['Casanova Island', 'vicedale', 918, 1012, 3],
  'dalton-island': ['Dalton Island', 'vicedale', 930, 1036, 3],
  'port-vice-city': ['Port Vice City', 'vicedale', 910, 1062, 3],
  'vespucci-island': ['Vespucci Island', 'vicedale', 932, 1080, 3],
  'gloriana-key': ['Gloriana Key', 'vicedale', 912, 1102, 3],
  'salton-memorial-island': ['Salton Memorial Island', 'vicedale', 936, 1118, 3],
  'vice-beach': ['Vice Beach', 'vicedale', 968, 1042, 2],
  'washington-beach': ['Washington Beach', 'vicedale', 968, 1000, 3],
  'ocean-beach': ['Ocean Beach', 'vicedale', 968, 1088, 3],
  'leaf-links': ['Leaf Links', 'vicedale', 966, 962, 3],
  'peregrine-bay': ['Peregrine Bay', 'vicedale', 640, 1245, 3],

  'mariana-county': ['Mariana County', 'mariana', 360, 1110, 1],
  'north-mariana-county': ['North Mariana County', 'mariana', 385, 955, 3],
  'nehrling-river': ['Nehrling River', 'mariana', 300, 938, 3],
  'breakwater-quarry': ['Breakwater Quarry', 'mariana', 545, 960, 3],
  capri: ['Capri', 'mariana', 125, 1045, 2],
  'tortoise-lake': ['Tortoise Lake', 'mariana', 165, 1005, 3],
  'capri-sound': ['Capri Sound', 'mariana', 62, 985, 3],
  belpoint: ['Belpoint', 'mariana', 38, 1085, 2],
  'pelican-valley': ['Pelican Valley', 'mariana', 330, 1060, 2],
  'cottonmouth-lake': ['Cottonmouth Lake', 'mariana', 260, 1015, 3],
  'wetman-bay': ['Wetman Bay', 'mariana', 230, 1145, 3],
  'gullet-marsh': ['Gullet Marsh', 'mariana', 600, 1125, 3],
  grassrivers: ['Grassrivers', 'mariana', 465, 1040, 2],
  'tola-bay': ['Tola Bay', 'mariana', 520, 1165, 3],
  'watson-bay': ['Watson Bay', 'mariana', 390, 1165, 2],
  'bobcat-key': ['Bobcat Key', 'mariana', 318, 1240, 3],
  'bobcat-bight': ['Bobcat Bight', 'mariana', 362, 1222, 3],
  'key-lento': ['Key Lento', 'mariana', 562, 1312, 2],
  'shoeless-keys': ['Shoeless Keys', 'mariana', 615, 1278, 3],
  'corsair-key': ['Corsair Key', 'mariana', 500, 1338, 3],
  southwind: ['Southwind', 'mariana', 350, 1380, 2],
  'abismo-key': ['Abismo Key', 'mariana', 440, 1398, 3],
  'permit-keys': ['Permit Keys', 'mariana', 300, 1432, 3],
  'riquezas-keys': ['Riquezas Keys', 'mariana', 200, 1418, 3],
  'leonida-bay': ['Leonida Bay', 'mariana', 430, 1340, 3],
  'mile-zero-air-station': ['Mile Zero Air Station', 'mariana', 100, 1440, 2],
};
export const COUNTIES = {
  lummox: { name: 'Lummox County', area: 'lummox-county' },
  kelly: { name: 'Kelly County', area: 'kelly-county' },
  leonard: { name: 'Leonard County', area: 'leonard-county' },
  vicedale: { name: 'Vice-Dale County', area: 'vice-dale-county' },
  mariana: { name: 'Mariana County', area: 'mariana-county' },
};
const COUNTY_BY_LABEL = { Lummox: 'lummox', Kelly: 'kelly', Leonard: 'leonard', 'Vice-Dale': 'vicedale', Mariana: 'mariana' };
const ALIAS = { 'mount kalaga': 'mount-kalaga-national-park', 'mount kalaga nation park': 'mount-kalaga-national-park', 'rock rudge': 'rockridge', 'emerland springs': 'emerald-springs', 'east lumox county': 'east-lummox-county', 'cottomouth lake': 'cottonmouth-lake', 'vcia': 'vcia' };
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const BYNAME = Object.fromEntries(Object.entries(AREAS).map(([id, a]) => [norm(a[0]), id]));
export const areaId = (name, county) => {
  const n = norm(name);
  if (n) { const id = BYNAME[n] || ALIAS[n]; if (id) return id; throw new Error(`Neznámá oblast mapy: "${name}"`); }
  const c = COUNTY_BY_LABEL[county] || county;
  if (c && COUNTIES[c]) return COUNTIES[c].area;
  return null;
};

const G = { coll: '#FF3E9A', act: '#FFB020', crime: '#FF5A4E', serv: '#21C8BE', travel: '#5B8CFF', places: '#A374FF' };
export const GROUPS = [
  ['coll', { en: 'Collectibles', cs: 'Sběratelské předměty' }],
  ['act', { en: 'Activities', cs: 'Aktivity' }],
  ['crime', { en: 'Robberies & gangs', cs: 'Loupeže a gangy' }],
  ['serv', { en: 'Shops & services', cs: 'Obchody a služby' }],
  ['travel', { en: 'Transport', cs: 'Doprava' }],
  ['places', { en: 'Places & secrets', cs: 'Místa a tajemství' }],
];
const PPX = ['PowerPyx', 'https://www.powerpyx.com/'];
const MOBA = ['Mobalytics', 'https://mobalytics.gg/gamebase/guides/grand-theft-auto-6-gas-station-map'];
const ATH = ['allthings.how', 'https://allthings.how/gta-6-convenience-store-locations/'];
const MMIO = ['mapmaster.io', 'https://mapmaster.io/games/grand-theft-auto-6/guides/Convenience%20Store'];
const ATHL = ['allthings.how', 'https://allthings.how/gta-6-liquor-store-locations/'];
const ATHF = ['allthings.how', 'https://allthings.how/gta-6-cafe-street-food-locations/'];
const PPXF = ['PowerPyx', 'https://www.powerpyx.com/gta-6-all-street-food-vendors-locations/'];
const ATHC = ['allthings.how', 'https://allthings.how/gta-6-cafe-street-food-locations/'];
const ROON = ['Roonby', 'https://roonby.com/2026/12/02/all-cafes-restaurants-and-street-food-locations-gta-6-and-what-they-sell/amp/'];
const PPXFF = ['PowerPyx', 'https://www.powerpyx.com/gta-6-all-fast-food-stores-locations/'];
const MMFF = ['mapmaster.io', 'https://mapmaster.io/games/grand-theft-auto-6/guides/Fast%20Food%20Store'];
const OURS = { en: 'our guides and the sources listed there', cs: 'naše návody a zdroje v nich uvedené' };
// Vrstvy: id, skupina, celkem ve hře (null = neznámé/nedává smysl), slug, název, popis, odkaz na návod, zdroje.
export const LAYERS = [
  { id: 'cards', g: 'coll', total: 480, slug: { en: 'collectible-cards', cs: 'sberatelske-karty' }, name: { en: 'Collectible cards', cs: 'Sběratelské karty' }, desc: { en: '480 cards in 18 sets, needed for the Gotta Catch ’Em All trophy and 100%. Several cards are missable in Chapters 1–2.', cs: '480 karet v 18 sadách, potřebných pro trofej Gotta Catch ’Em All a 100 %. Některé karty se dají v 1.–2. kapitole propásnout.' }, guide: 'gta-6-collectible-cards-all-18-sets', src: [PPX] },
  { id: 'flamingos', g: 'coll', total: 125, slug: { en: 'cocaine-flamingos', cs: 'kokainovi-plamenaci' }, name: { en: 'Cocaine Flamingos', cs: 'Kokainoví plameňáci' }, desc: { en: 'Plastic flamingos hiding cocaine, mostly in the Keys, Capri and Port Gellhorn. Locations confirmed by two or more sources are marked as verified.', cs: 'Plastoví plameňáci s kokainem, hlavně na Keys, v Capri a Port Gellhornu. Místa potvrzená aspoň dvěma zdroji jsou označená jako ověřená.' }, src: [['GTADB', 'https://gtadb.net/articles/gta-6-cocaine-flamingos-locations/'], ['GTA6Zoom', 'https://www.gta6zoom.com/en/collectibles/gta-6-flamingo-locations-and-how-to-find-them/'], PPX, ['Tech4Gamers', 'https://gta.tech4gamers.com/gta-6-cocaine-flamingo-locations/'], ['GTA6Bugs', 'https://www.gta6bugs.com/gta-6-cocaine-flamingo-locations/']] },
  { id: 'waink', g: 'coll', total: 108, slug: { en: 'waink-scans', cs: 'skeny-waink' }, name: { en: 'WAiNK scans', cs: 'Skeny WAiNK' }, desc: { en: 'Five sets to scan with the WAiNK app on foot: landmarks, curiosities, sculptures, Peewees billboards and No Flusher tags. 100 scans count for 100% and the You WAiNKer! trophy.', cs: 'Pět sad, které nafotíš aplikací WAiNK pěšky: památky, kuriozity, sochy, billboardy Peewees a značky No Flusher. Pro 100 % a trofej You WAiNKer! stačí 100 skenů.' }, src: [PPX] },
  { id: 'ahol', g: 'coll', total: 112, slug: { en: 'ahol-street-art', cs: 'street-art-ahol' }, name: { en: 'AHOL street art', cs: 'Street art AHOL' }, desc: { en: 'Everyday objects painted with AHOL street art in 11 sets, from fridges and mattresses to containers and TVs. Scan them with WAiNK; they have their own section in the collection and do not count toward the 100 WAiNK locations.', cs: 'Běžné předměty pomalované street artem AHOL v 11 sadách, od lednic a matrací po kontejnery a televize. Naskenuj je aplikací WAiNK; mají vlastní oddíl ve sbírce a do 100 míst WAiNK se nepočítají.' }, src: [PPX] },
  { id: 'magazines', g: 'coll', total: 34, slug: { en: 'magazines-books-comics', cs: 'casopisy-knihy-komiksy' }, name: { en: 'Magazines, books & comics', cs: 'Časopisy, knihy a komiksy' }, desc: { en: '27 reads plus 7 book swaps; the 100% checklist asks for 30 of 34. Several in Jason’s house and Starlet Motel are missable.', cs: '27 kousků ke čtení a 7 knihoven na výměnu; pro 100 % jich potřebuješ 30 z 34. Několik v Jasonově domě a ve Starlet Motelu se dá propásnout.' }, guide: 'gta-6-collectible-cards-all-18-sets', src: [PPX] },
  { id: 'underwater', g: 'coll', total: 33, slug: { en: 'underwater-discoveries', cs: 'podmorske-objevy' }, name: { en: 'Underwater discoveries', cs: 'Podmořské objevy' }, desc: { en: 'Wrecks and oddities on the sea floor; most lie off Mariana County. Take a boat with scuba gear.', cs: 'Vraky a kuriozity na mořském dně; většina leží u pobřeží Mariana County. Vezmi loď s potápěčskou výstrojí.' }, src: [PPX] },
  { id: 'meditation', g: 'coll', total: 10, slug: { en: 'meditation-spots', cs: 'meditacni-mista' }, name: { en: 'Meditation spots', cs: 'Meditační místa' }, desc: { en: '10 places, 18 meditations: most count once for Jason and once for Lucia. The summit of Mount Kalaga opens last.', cs: '10 míst, 18 meditací: většina se počítá jednou za Jasona a jednou za Lucii. Vrchol Mount Kalaga se otevře jako poslední.' }, guide: 'gta-6-meditation-spots-all-18-meditations', src: [PPX, ['Beebom', 'https://beebom.com/gta-6-meditation-spots-locations/']] },
  { id: 'stuntjumps', g: 'act', total: 130, slug: { en: 'stunt-jumps', cs: 'kaskaderske-skoky' }, name: { en: 'Stunt jumps', cs: 'Kaskadérské skoky' }, desc: { en: 'Ramps and jumps; any 250 of 397 stunts give Cunning Stunts, 300 count for 100%. Names match the in-game list.', cs: 'Rampy a skoky; libovolných 250 z 397 kaskadérských kousků dá trofej Cunning Stunts, 300 se počítá do 100 %. Názvy odpovídají seznamu ve hře.' }, guide: 'stunt-jumps-130-locations-gta-6', src: [PPX] },
  { id: 'bridges', g: 'act', total: 202, slug: { en: 'under-the-bridges', cs: 'pod-mosty' }, name: { en: 'Under the Bridges', cs: 'Průlety pod mosty' }, desc: { en: 'Fly a plane under each bridge. They count among the 397 stunts (300 needed for 100%); names follow the in-game list. Where the exact area is not published, the pin sits on the county.', cs: 'Proleť letadlem pod každým mostem. Počítají se mezi 397 kaskadérských kousků (pro 100 % stačí 300); názvy odpovídají seznamu ve hře. Kde přesná oblast není zveřejněná, je značka na okresu.' }, guide: 'stunts-under-the-bridges-knife-flights-base-jumps-gta-6', src: [PPX] },
  { id: 'basejumps', g: 'act', total: 25, slug: { en: 'base-jumps', cs: 'base-jumpy' }, name: { en: 'Base jumps', cs: 'Base jumpy' }, desc: { en: 'Parachute courses from rooftops and peaks; finishing with any time counts.', cs: 'Padákové trasy ze střech a vrcholů; počítá se dokončení v jakémkoli čase.' }, src: [PPX] },
  { id: 'knifeflights', g: 'act', total: 40, slug: { en: 'knife-flights', cs: 'knife-flights' }, name: { en: 'Knife flights', cs: 'Průlety bokem (knife flights)' }, desc: { en: 'Fly a plane on its side between two towers; all are in Vice City and Vice Beach.', cs: 'Proleť letadlem bokem mezi dvěma věžemi; všechny jsou ve Vice City a na Vice Beach.' }, src: [PPX] },
  { id: 'races', g: 'act', total: null, slug: { en: 'races', cs: 'zavody' }, name: { en: 'Races & race challenges', cs: 'Závody a závodní výzvy' }, desc: { en: 'Race venues and trials with gold medals.', cs: 'Závodní místa a výzvy se zlatými medailemi.' }, guide: 'gta-6-unique-races-all-40-venues', src: [OURS] },
  { id: 'pool', g: 'act', total: 7, slug: { en: 'pool-opponents', cs: 'kulecnik' }, name: { en: 'Pool opponents', cs: 'Soupeři v kulečníku' }, desc: { en: 'Seven bars with a pool opponent.', cs: 'Sedm barů se soupeřem v kulečníku.' }, guide: 'pool-opponents-all-7-locations-gta-6', src: [OURS] },
  { id: 'golf', g: 'act', total: 5, slug: { en: 'golf', cs: 'golf' }, name: { en: 'Golf & mini golf', cs: 'Golf a minigolf' }, desc: { en: 'Two golf courses and three mini-golf courses.', cs: 'Dvě golfová hřiště a tři minigolfy.' }, guide: 'golf-and-mini-golf-courses-gta-6', src: [OURS] },
  { id: 'ranges', g: 'act', total: 2, slug: { en: 'shooting-ranges', cs: 'strelnice' }, name: { en: 'Shooting ranges', cs: 'Střelnice' }, desc: { en: 'Griffin and Rodgers Ranch: 42 gold medals in total.', cs: 'Griffin a Rodgers Ranch: celkem 42 zlatých medailí.' }, guide: 'shooting-ranges-griffin-rodgers-42-gold-medals-gta-6', src: [OURS] },
  { id: 'fishing', g: 'act', total: 35, page: 'wildlife', slug: { en: 'fishing-spots', cs: 'rybarska-mista' }, name: { en: 'Fishing spots', cs: 'Rybářská místa' }, desc: { en: 'One fishing hotspot for each of the 35 fish in the Wildlife logbook, with the lure it needs and whether you need a boat. Pins sit in the middle of the named area; the hotspot itself shows on the in-game map once you know it.', cs: 'Jedno rybářské místo pro každou z 35 ryb v zápisníku přírody, s potřebnou návnadou a s tím, jestli potřebuješ loď. Špendlíky jsou uprostřed uvedené oblasti; samotné místo se ukáže na mapě ve hře, jakmile ho znáš.' }, src: [['Pindrop', 'https://pindrop.gg/gta-6/checklists/fishing-spots'], ['NoobFeed', 'https://www.noobfeed.com/articles/gta-6-fishing-spots']] },
  { id: 'game', g: 'act', total: null, page: 'wildlife', guide: 'brets-target-decks-all-15-hunts-gta-6', slug: { en: 'hunting-areas', cs: 'loviste' }, name: { en: 'Hunting areas', cs: 'Loviště' }, desc: { en: 'Where the hunting animals of the Wildlife logbook live, one pin per named area, with the recommended weapon. Animals that roam all wetlands or forests are only in the logbook. Pins sit in the middle of the area, so look around it.', cs: 'Kde žije lovná zvěř ze zápisníku přírody – jeden špendlík za každou jmenovanou oblast, s doporučenou zbraní. Zvířata, která žijí ve všech mokřadech nebo lesích, jsou jen v zápisníku. Špendlíky jsou uprostřed oblasti, takže se rozhlédni kolem.' }, src: [['KeenGamer', 'https://www.keengamer.com/articles/guides/gta-6-hunting-guide-all-61-hunting-animals-and-locations/']] },
  { id: 'hunting', g: 'act', total: 8, page: 'wildlife', guide: 'brets-target-decks-all-15-hunts-gta-6', slug: { en: 'unique-animals', cs: 'unikatni-zvirata' }, name: { en: 'Unique animals (hunting)', cs: 'Unikátní zvířata (lov)' }, desc: { en: 'Where the 8 Unique animals of the Hunting logbook appear, with the top reward for each. They only spawn after Bret gives you their clue.', cs: 'Kde se objevuje 8 unikátních zvířat ze zápisníku lovu a nejvyšší odměnu za každé. Objeví se až poté, co ti Bret dá vodítko.' }, src: [['KeenGamer', 'https://www.keengamer.com/articles/guides/gta-6-hunting-guide-all-61-hunting-animals-and-locations/']] },
  { id: 'gyms', g: 'act', total: null, slug: { en: 'gyms', cs: 'posilovny' }, name: { en: 'Gyms', cs: 'Posilovny' }, desc: { en: 'Where to train stamina and strength.', cs: 'Kde trénovat výdrž a sílu.' }, guide: 'gym-and-fitness-in-gta-6-where-to-train', src: [OURS] },
  { id: 'moses', g: 'act', total: 6, slug: { en: 'moses-vehicles', cs: 'auta-pro-mosese' }, name: { en: 'Moses’ vehicles', cs: 'Auta pro Mosese' }, desc: { en: 'Six vehicles to steal for Moses.', cs: 'Šest vozidel, která ukradneš pro Mosese.' }, guide: 'moses-steal-vehicles-strand-gta-6', src: [OURS] },
  { id: 'gangops', g: 'crime', total: 39, page: 'codes', slug: { en: 'gang-operations', cs: 'operace-gangu' }, name: { en: 'Gang operations', cs: 'Operace gangů' }, desc: { en: 'Illegal operations to rob: one per gang gives Pest Control, all 39 count for 100%. Where the exact spot is not published yet, the area is the gang’s home turf.', cs: 'Nelegální operace k vyloupení: jedna od každého gangu dá trofej Pest Control, všech 39 se počítá do 100 %. Kde přesné místo zatím není zveřejněné, je uvedená domovská oblast gangu.' }, src: [PPX, ['KeenGamer', 'https://www.keengamer.com/articles/guides/how-to-rob-illegal-operations-in-gta-6-all-9-gangs-and-the-pest-control-trophy/']] },
  { id: 'banks', g: 'crime', total: 22, slug: { en: 'banks', cs: 'banky' }, name: { en: 'Banks', cs: 'Banky' }, desc: { en: '14 small banks and 8 large banks with vaults, with payout ranges.', cs: '14 malých bank a 8 velkých bank s trezorem, s rozpětím výplat.' }, guide: 'gta-6-bank-locations-all-22-bank-jobs-payouts', src: [OURS] },
  { id: 'pawn', g: 'crime', total: 35, slug: { en: 'pawn-and-jewelry', cs: 'zastavarny-a-klenotnictvi' }, name: { en: 'Pawn shops & jewelers', cs: 'Zastavárny a klenotnictví' }, desc: { en: 'Stores you can rob, with payout ranges.', cs: 'Obchody, které můžeš vykrást, s rozpětím výplat.' }, guide: 'pawn-shops-jewelry-stores-and-payday-loans-gta-6-payouts', src: [OURS] },
  { id: 'payday', g: 'crime', total: 7, slug: { en: 'payday-loans', cs: 'pujcky-do-vyplaty' }, name: { en: 'Payday loan stores', cs: 'Půjčky do výplaty' }, desc: { en: 'Seven payday-loan stores to rob.', cs: 'Sedm poboček půjček do výplaty k vykradení.' }, guide: 'pawn-shops-jewelry-stores-and-payday-loans-gta-6-payouts', src: [OURS] },
  { id: 'fences', g: 'crime', total: 5, slug: { en: 'fences', cs: 'prekupnici' }, name: { en: 'Fences', cs: 'Překupníci' }, desc: { en: 'Where to sell loot bags.', cs: 'Kde prodat lup.' }, guide: 'gta-6-fence-locations-and-loot-bags', src: [OURS] },
  { id: 'ammunation', g: 'serv', total: 24, slug: { en: 'ammu-nation', cs: 'ammu-nation' }, name: { en: 'Ammu-Nation stores', cs: 'Obchody Ammu-Nation' }, desc: { en: 'All 24 gun stores; expanded stores sell sniper rifles.', cs: 'Všech 24 obchodů se zbraněmi; rozšířené prodávají odstřelovací pušky.' }, guide: 'all-24-ammu-nation-stores-gta-6-by-county', src: [OURS] },
  { id: 'modshops', g: 'serv', total: 14, slug: { en: 'mod-shops', cs: 'autodilny' }, name: { en: 'Mod shops', cs: 'Autodílny' }, desc: { en: '14 shops, each with its own specialty.', cs: '14 dílen, každá má svou specialitu.' }, guide: 'gta-6-car-customization-and-repairs-all-14', src: [OURS] },
  { id: 'tattoo', g: 'serv', total: 11, slug: { en: 'tattoo-shops', cs: 'tetovani' }, name: { en: 'Tattoo shops', cs: 'Tetovací studia' }, desc: { en: '11 studios and their styles.', cs: '11 studií a jejich styly.' }, guide: 'how-tattoo-shops-gta-6', src: [OURS] },
  { id: 'clothing', g: 'serv', total: 84, slug: { en: 'clothing-stores', cs: 'obchody-s-obleceni' }, name: { en: 'Clothing & footwear stores', cs: 'Obchody s oblečením a obuví' }, desc: { en: '67 clothing stores in five styles and 17 footwear shops; 77 of them are named in our sources. Stores of the same brand stock the same range.', cs: '67 obchodů s oblečením v pěti stylech a 17 obuvnictví; 77 z nich naše zdroje jmenují. Obchody stejné značky mají stejný sortiment.' }, guide: 'gta-6-clothing-and-footwear-stores-all-67-and-17', src: [OURS] },
  { id: 'barbers', g: 'serv', total: 18, slug: { en: 'barbers-and-salons', cs: 'holicstvi-a-salony' }, name: { en: 'Barbers & hair salons', cs: 'Holičství a kadeřnictví' }, desc: { en: 'All 18 places to change hair, beard and make-up. The exact spot shows on the in-game map once the area is uncovered.', cs: 'Všech 18 míst, kde změníš účes, vousy a líčení. Přesné místo ukáže mapa ve hře, jakmile oblast odkryješ.' }, guide: 'how-barbers-and-salons-gta-6', src: [OURS] },
  { id: 'paynspray', g: 'serv', total: 19, slug: { en: 'pay-n-spray', cs: 'pay-n-spray' }, name: { en: "Pay 'n' Spray", cs: "Pay 'n' Spray" }, desc: { en: 'Repair and respray so the police no longer recognise your car. 19 shops in all five counties.', cs: 'Oprava a přelakování, aby policie auto přestala poznávat. 19 dílen ve všech pěti okresech.' }, guide: 'gta-6-fuel-food-and-repair-stops-by-county', src: [OURS] },
  { id: 'gas', g: 'serv', total: 57, slug: { en: 'gas-stations', cs: 'benzinky' }, name: { en: 'Gas stations', cs: 'Benzínky' }, desc: { en: 'All 57 places to refuel, by brand and area: 7 in Mariana, 26 in Vice-Dale, 6 in Leonard, 12 in Kelly and 6 in Lummox County. Every vehicle burns fuel, so plan stops on long trips.', cs: 'Všech 57 míst, kde natankuješ, podle značky a oblasti: 7 v Marianě, 26 ve Vice-Dale, 6 v Leonardu, 12 v Kelly a 6 v Lummox County. Každé vozidlo spotřebovává palivo, takže na dlouhých cestách plánuj zastávky.' }, guide: 'gta-6-fuel-food-and-repair-stops-by-county', src: [OURS, MOBA] },
  { id: 'stores', g: 'serv', total: 72, slug: { en: 'convenience-stores', cs: 'vecerky' }, name: { en: 'Convenience stores', cs: 'Večerky' }, desc: { en: 'All 72 convenience stores, farm shops and supermarkets: 10 in Mariana, 37 in Vice-Dale, 5 in Leonard, 14 in Kelly and 6 in Lummox County. Food and drinks for health, and most of them can be held up for cash.', cs: 'Všech 72 večerek, farmářských obchodů a supermarketů: 10 v Marianě, 37 ve Vice-Dale, 5 v Leonardu, 14 v Kelly a 6 v Lummox County. Jídlo a pití na zdraví a většinu z nich můžeš přepadnout kvůli penězům.' }, guide: 'gta-6-fuel-food-and-repair-stops-by-county', src: [OURS, ATH, MMIO] },
  { id: 'liquor', g: 'crime', total: 14, slug: { en: 'liquor-stores', cs: 'obchody-s-alkoholem' }, name: { en: 'Liquor stores', cs: 'Obchody s alkoholem' }, desc: { en: 'All 14 liquor stores, all with low security. The ones in Ocean Beach, Vice Beach and Ambrosia give the biggest stick-up take; most have an ATM inside.', cs: 'Všech 14 obchodů s alkoholem, všechny se slabou ochranou. Největší lup při přepadení dají ty v Ocean Beach, na Vice Beach a v Ambrosii; většina má uvnitř bankomat.' }, src: [ATHL] },
  { id: 'food', g: 'serv', total: 118, slug: { en: 'street-food', cs: 'poulicni-jidlo' }, name: { en: 'Street food', cs: 'Pouliční jídlo' }, desc: { en: 'Food stands with a known area: hot dogs, beach bars, coffee and grills. The in-game tracker counts 118 stands (other lists give 105 to 174); only those with a published area are pinned here. Eating refills health.', cs: 'Stánky s jídlem se známou oblastí: hot dogy, plážové bary, káva a grily. Herní tracker počítá 118 stánků (jiné seznamy uvádějí 105 až 174); připínáme jen ty se zveřejněnou oblastí. Jídlo doplní zdraví.' }, src: [ATHF, PPXF] },
  { id: 'cafes', g: 'serv', total: 87, slug: { en: 'cafes-and-takeout', cs: 'kavarny-a-jidlo-s-sebou' }, name: { en: 'Cafes & takeout', cs: 'Kavárny a jídlo s sebou' }, desc: { en: 'Cafes, bakeries, ice cream and takeout counters with a known area; chains such as Mezzasega Espresso, Milk King and Mamma Cita’s have several branches. The in-game tracker counts 87 places; only those with a published area are pinned here.', cs: 'Kavárny, pekárny, zmrzlina a okénka s jídlem s sebou se známou oblastí; řetězce jako Mezzasega Espresso, Milk King nebo Mamma Cita’s mají víc poboček. Herní tracker počítá 87 podniků; připínáme jen ty se zveřejněnou oblastí.' }, src: [ATHC, ROON] },
  { id: 'fastfood', g: 'serv', total: 21, slug: { en: 'fast-food', cs: 'rychle-obcerstveni' }, name: { en: 'Fast food', cs: 'Rychlé občerstvení' }, desc: { en: 'All 21 fast food restaurants that two independent lists agree on: Burger Shot, Pollo Diablo, Taco Bomb, Marbles, Peewees, Chacey’s and two waffle houses. A meal gives a short stat boost, and the tills can be robbed. Restaurants that only one list names (for example more branches in Downtown) are left out until a second source confirms them.', cs: 'Všech 21 podniků rychlého občerstvení, na kterých se shodnou dva nezávislé seznamy: Burger Shot, Pollo Diablo, Taco Bomb, Marbles, Peewees, Chacey’s a dvě vaflárny. Jídlo dá krátké zlepšení statistik a pokladny jdou vykrást. Podniky, které uvádí jen jeden seznam (třeba další pobočky v Downtownu), přidáme, až je potvrdí druhý zdroj.' }, src: [PPXFF, MMFF] },
  { id: 'carwash', g: 'serv', total: 6, slug: { en: 'car-washes', cs: 'mycky' }, name: { en: 'Car washes', cs: 'Myčky' }, desc: { en: 'Six car washes, all in Vice City.', cs: 'Šest myček, všechny ve Vice City.' }, guide: 'gta-6-fuel-food-and-repair-stops-by-county', src: [OURS] },
  { id: 'garages', g: 'serv', total: null, slug: { en: 'garages', cs: 'garaze' }, name: { en: 'Garages', cs: 'Garáže' }, desc: { en: 'Garages to buy and the free ones from the story and editions.', cs: 'Garáže na koupi a ty zdarma z příběhu a edic.' }, guide: 'gta-6-safehouses-and-garages-by-region-with-prices', src: [OURS] },
  { id: 'safehouses', g: 'serv', total: 5, slug: { en: 'safehouses', cs: 'ukryty' }, name: { en: 'Safehouses', cs: 'Úkryty' }, desc: { en: 'The five story safehouses.', cs: 'Pět úkrytů z příběhu.' }, guide: 'gta-6-safehouses-and-garages-by-region-with-prices', src: [OURS] },
  { id: 'weapons', g: 'crime', total: 130, page: 'wvars', guide: 'vid-hidden-weapon-variants-chapter-1-names', slug: { en: 'weapon-variants', cs: 'varianty-zbrani' }, name: { en: 'Weapon variants', cs: 'Varianty zbraní' }, desc: { en: 'Named one-off guns and knives: free pickups in the open world, shop exclusives with prices and rewards from secrets. Only spots that two sources agree on.', cs: 'Pojmenované jedinečné zbraně a nože: volně ležící v otevřeném světě, exkluzivity obchodů s cenou a odměny z tajemství. Jen místa, na kterých se shodnou dva zdroje.' }, src: [OURS, PPX, ['Detonated', 'https://detonated.com/gta-6-weapon-variant-locations'], ['KeenGamer', 'https://www.keengamer.com/articles/guides/gta-6-best-early-game-unique-weapon-locations/'], ['AltChar', 'https://www.altchar.com/guides/grand-theft-auto-6-all-unique-weapons-and-their-locations-aFx9t7u4EV7n'], ['KeenGamer – all weapons', 'https://www.keengamer.com/articles/guides/gta-6-all-weapons-list-and-how-to-get-them/'], ['Overgear', 'https://overgear.com/guides/gta-6/unique-weapons-locations/'], ['The Game Haus', 'https://thegamehaus.com/gta-6/all-gta-6-unique-weapons-locations-how-to-find-them/2026/11/23/']] },
  { id: 'rarevehicles', g: 'travel', total: null, slug: { en: 'rare-vehicles', cs: 'vzacna-vozidla' }, name: { en: 'Rare vehicles', cs: 'Vzácná vozidla' }, desc: { en: 'Named one-off variants parked in fixed spots, often faster than the street version. Each has its stats on our vehicle pages.', cs: 'Pojmenované jedinečné varianty, které stojí na pevném místě a často jsou rychlejší než verze z ulice. Statistiky každé najdeš na našich stránkách vozidel.' }, src: [OURS] },
  { id: 'trains', g: 'travel', total: 25, slug: { en: 'train-stations', cs: 'vlakove-stanice' }, name: { en: 'Train stations', cs: 'Vlakové stanice' }, desc: { en: 'Stations named in our sources (25 in total).', cs: 'Stanice jmenované v našich zdrojích (celkem jich je 25).' }, guide: 'gta-6-airports-helipads-and-airstrips-where-to-find-aircraft', src: [OURS] },
  { id: 'aircraft', g: 'travel', total: null, slug: { en: 'aircraft', cs: 'letadla' }, name: { en: 'Planes & helicopters', cs: 'Letadla a vrtulníky' }, desc: { en: 'Reliable aircraft spawns.', cs: 'Spolehlivá místa, kde stojí letadla a vrtulníky.' }, guide: 'how-where-to-find-aircraft-gta-6', src: [OURS] },
  { id: 'marinas', g: 'travel', total: null, slug: { en: 'boats', cs: 'lode' }, name: { en: 'Boats & docks', cs: 'Lodě a mola' }, desc: { en: 'Docks with a free boat or airboat.', cs: 'Mola s lodí nebo vznášedlem zdarma.' }, guide: 'gta-6-marinas-docks-and-where-to-find-boats', src: [OURS] },
  { id: 'nightlife', g: 'places', total: null, slug: { en: 'nightlife', cs: 'nocni-zivot' }, name: { en: 'Clubs & bars', cs: 'Kluby a bary' }, desc: { en: 'Strip clubs, nightclubs and notable bars.', cs: 'Striptýzové kluby, noční kluby a známé bary.' }, guide: 'gta-6-bars-and-nightlife-venues-where-to-drink-and-play', src: [OURS] },
  { id: 'landmarks', g: 'places', total: null, slug: { en: 'landmarks', cs: 'mista' }, name: { en: 'Landmarks', cs: 'Významná místa' }, desc: { en: 'Big places worth knowing.', cs: 'Velká místa, která stojí za to znát.' }, src: [OURS] },
  { id: 'secrets', g: 'places', total: null, slug: { en: 'secrets', cs: 'tajemstvi' }, name: { en: 'Secrets & easter eggs', cs: 'Tajemství a easter eggy' }, desc: { en: 'UFOs, Bigfoot, the portal to old Vice City with all 12 substations, Russo\'s bunkers, Nancy\'s tower, the 1010 murals and other easter eggs.', cs: 'UFO, Bigfoot, portál do starého Vice City se všemi 12 rozvodnami, bunkry prezidenta Russa, Nancyin vysílač, malby 1010 a další easter eggy.' }, src: [OURS] },
].map((l) => ({ ...l, color: G[l.g] }));

// Rychlé sady vrstev v panelu mapy.
const inGroup = (g) => LAYERS.filter((l) => l.g === g).map((l) => l.id);
export const PRESETS = [
  { id: 'p100', n: { en: '100% route', cs: 'Na 100 %' }, layers: ['cards', 'flamingos', 'waink', 'magazines', 'underwater', 'meditation', 'stuntjumps', 'bridges', 'knifeflights', 'basejumps', 'gangops', 'banks', 'payday', 'pawn', 'fences', 'races', 'pool', 'golf', 'ranges'] },
  { id: 'coll', n: { en: 'Collectibles', cs: 'Sběratelské' }, layers: inGroup('coll') },
  { id: 'stunts', n: { en: 'Stunts', cs: 'Kaskadérské kousky' }, layers: ['stuntjumps', 'bridges', 'knifeflights', 'basejumps'] },
  { id: 'money', n: { en: 'Money', cs: 'Peníze' }, layers: ['banks', 'pawn', 'payday', 'liquor', 'stores', 'fences', 'gangops'] },
  { id: 'serv', n: { en: 'Shops & services', cs: 'Obchody a služby' }, layers: inGroup('serv') },
];

const read = (f) => fs.readFileSync(path.join(DIR, f), 'utf8').split('\n').filter((ln) => ln.trim() && !ln.startsWith('#')).map((ln) => ln.split('|').map((x) => x.trim()));
const hid = (...parts) => crypto.createHash('sha1').update(parts.join('|')).digest('base64url').replace(/[-_]/g, '').slice(0, 7).toLowerCase();
const bi = (en, cs) => ({ en: en || '', cs: cs || en || '' });
const SRCNAME = { ppx: 'PowerPyx', gtadb: 'GTADB', zoom: 'GTA6Zoom', t4g: 'Tech4Gamers', bugs: 'GTA6Bugs', beebom: 'Beebom', ours: { en: 'our guide', cs: 'náš návod' } };

// Souřadnice na oficiální mapě (metry ve hře; x na východ, y na sever): středy a obrysy oblastí a pojmenovaná místa.
// Zdroj: GTA VI Landmarks Data (CC BY 4.0, https://map.gtadb.org), převedeno nástrojem tools/mapgeo.py.
const GEO = JSON.parse(fs.readFileSync(path.join(DIR, 'areas_geo.json'), 'utf8')).areas;
const LMK = JSON.parse(fs.readFileSync(path.join(DIR, 'landmarks.json'), 'utf8')).items; // [id, name, district, place, x, y, kind]
const GENERIC = new Set(['house', 'pool', 'park', 'bridge', 'lake', 'beach', 'marina', 'pier', 'church', 'dock', 'docks', 'store', 'shop', 'motel', 'hotel', 'garage', 'warehouse', 'gas station', 'parking lot', 'parking garage', 'bus stop', 'water tower', 'cell tower', 'radio tower', 'radio mast', 'tunnel', 'footbridge', 'train bridge', 'train station', 'train tunnel', 'restrooms', 'public restrooms', 'tennis court', 'basketball court', 'construction site', 'cabin', 'boat ramp', 'runway', 'airfield', 'prison', 'school', 'lighthouse', 'shoreline', 'water tank', 'lock', 'car wash', 'casino', 'cove', 'billboard', 'sign', 'mansion', 'apartments', 'condos', 'trailer park', 'golf course', 'baseball field', 'playground', 'gym', 'bar', 'diner', 'restaurant', 'office', 'factory', 'farm', 'barn', 'ranch', 'swamp', 'river', 'creek', 'canal', 'island', 'key', 'keys', 'bay', 'channel', 'stadium', 'arena', 'mall', 'market', 'library', 'hospital', 'police station', 'fire station', 'court', 'museum', 'theater', 'theatre', 'cinema', 'temple', 'chapel', 'cemetery', 'tower', 'monument', 'statue', 'fountain', 'plaza', 'square', 'station', 'food mart', 'ltd food mart', 'pawn shop', 'pharmacy', 'xero gas station', 'xero gas', 'arrow gas station', 'gas', 'liquor store', 'big house', 'souvenir shop', 'gift shop', 'clothing store', 'hair salon', 'barber shop', 'car dealership', 'auto repair', 'storage', 'self storage', 'laundromat', 'convenience store', 'supermarket', 'grocery store', 'bodega', 'nightclub', 'strip club', 'the house']);
const LMIDX = LMK.map(([id, name, , , x, y]) => ({ id, name, n: norm(name), x, y })).filter((l) => l.n.length >= 5 && !GENERIC.has(l.n) && (l.n.includes(' ') || l.n.length >= 7));
const near = (text, c, maxD) => {
  const t = ' ' + norm(text) + ' '; let best = null;
  for (const l of LMIDX) {
    if (!t.includes(' ' + l.n + ' ')) continue;
    const dd = c ? Math.hypot(l.x - c[0], l.y - c[1]) : 0; if (c && dd > maxD) continue;
    if (!best || l.n.length > best.l.n.length || (l.n.length === best.l.n.length && dd < best.d)) best = { l, d: dd };
  }
  return best && best.l;
};

// Druhé kolo pro položky bez shody: místa v oblasti položky včetně obecných názvů a značek (Xero, LTD, Fleeca…).
// Z více stejných míst rozhodne přídavné jméno světové strany („southern Xero gas station“), jinak jen když leží u sebe.
const BYAREA = new Map();
for (const r of LMK) for (const k of new Set([r[2], r[3]])) { if (!k) continue; const n = norm(k); if (!BYAREA.has(n)) BYAREA.set(n, []); BYAREA.get(n).push(r); }
const TOO_GENERIC = new Set(['house', 'home', 'building', 'shed', 'garage', 'parking lot', 'parking garage', 'parking', 'bus stop', 'bridge', 'train bridge', 'tunnel', 'train tunnel', 'park', 'lake', 'pond', 'beach', 'tank', 'construction site', 'warehouse', 'store', 'shop', 'trailer', 'dock', 'pier', 'office', 'canal', 'marina', 'pawn shop', 'restrooms', 'cabin']);
const STOPW = new Set(['the', 'old', 'new', 'big', 'little', 'north', 'south', 'east', 'west', 'gas', 'food', 'vice', 'city', 'leonida', 'grand', 'royal', 'golden', 'blue', 'red', 'green', 'white', 'black', 'pink', 'ocean', 'beach', 'bay', 'key', 'lake', 'park', 'port', 'san', 'santa', 'los', 'las', 'la', 'el', 'de', 'del', 'saint', 'mount', 'fort', 'pawn', 'bank', 'motel', 'hotel', 'house', 'club', 'bar', 'cafe', 'shop', 'store', 'train', 'metro', 'fire', 'police', 'water', 'cell', 'radio', 'public', 'private', 'state', 'county', 'national', 'american', 'super', 'mega', 'one', 'two', 'three']);
const DIRADJ = [[/ (southern|southernmost) /, (a, b) => a[5] - b[5]], [/ (northern|northernmost) /, (a, b) => b[5] - a[5]], [/ (eastern|easternmost) /, (a, b) => b[4] - a[4]], [/ (western|westernmost) /, (a, b) => a[4] - b[4]]];
const CATS = ['gas station', 'motel', 'marina', 'church', 'school', 'fire station', 'police station', 'hospital', 'stadium', 'baseball field', 'lifeguard tower', 'water tower', 'trailer park', 'campground', 'quarry', 'airfield', 'airport', 'golf', 'supermarket', 'food mart', 'gym', 'diner', 'laundromat', 'car wash', 'cemetery', 'library', 'post office', 'museum', 'casino', 'lighthouse'];
const DIRV = { north: [0, 1], south: [0, -1], east: [1, 0], west: [-1, 0] };
const BRANDS = ['xero', 'ltd', 'fleeca', 'arrow', 'woodhatch', 'bean machine', '247', '24 7'];
const CATS2 = ['gas station', 'water tower', 'radio tower', 'marina', 'motel', 'trailer park', 'food mart', 'airfield', 'lighthouse', 'pharmacy', 'train station', 'fire station', 'police station', 'church', 'school', 'hospital'];
const AREANAMES = Object.values(AREAS).map((a) => norm(a[0])).filter((n) => n.length >= 4);
const LMPLACES = new Set(LMK.flatMap((r) => [norm(r[2] || ''), norm(r[3] || '')]).filter(Boolean)); // čtvrti a místa z dat (např. Allied Crystal)
const NAMECOUNT = new Map(); for (const r of LMK) { const n = norm(r[1]); NAMECOUNT.set(n, (NAMECOUNT.get(n) || 0) + 1); }
const startsWithArea = (n) => AREANAMES.some((a) => n === a || n.startsWith(a + ' '));
const nearLocal = (text, areaName, c, lvl) => {
  const t = ' ' + norm(text) + ' ';
  const own = BYAREA.get(norm(areaName || '')) || [];
  const R = lvl === 3 ? 900 : lvl === 2 ? 1500 : 0;
  const cand = c && R ? [...new Set(own.concat(LMK.filter((r) => Math.hypot(r[4] - c[0], r[5] - c[1]) < R)))] : own;
  if (!cand.length) return null;
  const pick = (list) => {
    if (!list.length) return null; if (list.length === 1) return list[0];
    for (const [re, cmp] of DIRADJ) if (re.test(t)) return list.slice().sort(cmp)[0];
    const xs = list.map((r) => r[4]), ys = list.map((r) => r[5]);
    return Math.max(...xs) - Math.min(...xs) < 150 && Math.max(...ys) - Math.min(...ys) < 150 ? list[0] : null;
  };
  // 1) celé jméno místa (ne obecné, ne jen název oblasti)
  // názvy, které se v datech opakují (Fleeca, Water Tower…), jen z oblasti položky
  const full = cand.filter((r) => { const n = norm(r[1]); return n.length >= 4 && !TOO_GENERIC.has(n) && !AREANAMES.includes(n) && (NAMECOUNT.get(n) < 2 || own.includes(r)) && t.includes(' ' + n + ' '); });
  if (full.length) { const L = Math.max(...full.map((r) => norm(r[1]).length)); const p = pick(full.filter((r) => norm(r[1]).length === L)); if (p) return [p, norm(p[1])]; }
  // 2) první dvě slova jména („Ruth & Tamar's Market…“, „Leaf Links Golf…“)
  const pre = cand.filter((r) => { const n = norm(r[1]); const w = n.split(' '); if (w.length < 3 || STOPW.has(w[0]) || startsWithArea(n)) return false; const k = w[0] + ' ' + w[1]; return k.length >= 7 && !LMPLACES.has(k) && t.includes(' ' + k + ' '); });
  if (pre.length) { const p = pick(pre); if (p) return [p, norm(p[1]).split(' ').slice(0, 2).join(' ')]; }
  // 3) řetězce (Xero, LTD, Fleeca…): jen místa v oblasti položky
  for (const b of BRANDS) { if (!t.includes(' ' + b + ' ')) continue; const p = pick(own.filter((r) => (' ' + norm(r[1]) + ' ').includes(' ' + b + ' '))); if (p) return [p, b]; }
  // 4) „the (přídavné jméno) gas station“: jen když je takové místo v oblasti jediné
  if (BRANDS.some((b) => t.includes(' ' + b + ' '))) return null; // značku řeší krok 3; obecné „gas station“ by mohlo trefit jinou značku
  for (const k of CATS2) { if (!new RegExp(` the (?:[a-z]+ )?${k} `).test(t)) continue; const p = pick(own.filter((r) => norm(r[1]).includes(k))); if (p) return [p, k]; }
  return null;
};
// „east of the X“ → posun o 50 m od místa X daným směrem
const dirOffset = (text, key) => { const m = (' ' + norm(text) + ' ').match(new RegExp(` (north|south|east|west)(?: (east|west))? of (?:the )?${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} `)); if (!m) return [0, 0]; const v = [DIRV[m[1]][0] + (m[2] ? DIRV[m[2]][0] : 0), DIRV[m[1]][1]]; const l = Math.hypot(v[0], v[1]) || 1; return [(v[0] / l) * 50, (v[1] / l) * 50]; };

export function loadMap() {
  const items = [];
  const add = (layer, area, title, desc, extra = {}) => { const id = `${layer}-${hid(layer, area || '', !title ? '' : typeof title === 'string' ? title : title.en, desc ? desc.en : '', extra.sub ? extra.sub.en || extra.sub : '')}`; items.push({ id, layer, area, title, desc, ...extra }); };
  for (const [set, n, card, county, area, en, cs] of read('cards.tsv')) add('cards', areaId(area, county), card, bi(en, cs), { sub: bi(`${set} #${n}`, `${set} č. ${n}`), miss: /missable|gone after/i.test(card + en) });
  for (const [area, en, cs, src] of read('flamingos.tsv')) { const s = src.split(','); add('flamingos', areaId(area), null, bi(en, cs), { ok: s.length >= 2, srcs: s.map((k) => SRCNAME[k] || k) }); }
  for (const [n, name, area, en, cs, nen, ncs] of read('meditation.tsv')) add('meditation', areaId(area), name, bi(en, cs), { sub: bi(`#${n} · ${nen}`, `č. ${n} · ${ncs}`), miss: /missable/i.test(nen) });
  for (const [n, title, area, en, cs, miss] of read('magazines.tsv')) add('magazines', areaId(area), title, bi(en, cs), { sub: bi(`#${n}`, `č. ${n}`), miss: miss === '1' });
  const OPCODE = {}; try { for (const c of JSON.parse(fs.readFileSync(path.join(DIR, '..', 'db', 'codes.json'), 'utf8')).items) if (c.op) OPCODE[c.op] = c; } catch {} // kód trezoru u operace gangu (content/db/codes.json)
  for (const [n, gang, op, area, prec] of read('gangops.tsv')) add('gangops', area ? areaId(area) : null, op, prec === 'turf' ? bi(`${gang} – area of the gang’s turf; the exact building is on the in-game map.`, `${gang} – oblast území gangu; přesnou budovu ukáže mapa ve hře.`) : prec === 'none' ? bi(`${gang} – location not published yet.`, `${gang} – místo zatím není zveřejněné.`) : bi(gang, gang), { sub: OPCODE[op] ? bi(`#${n} · ${OPCODE[op].lock === 'door' ? 'door' : 'safe'} code ${OPCODE[op].code}`, `č. ${n} · kód ${OPCODE[op].lock === 'door' ? 'dveří' : 'trezoru'} ${OPCODE[op].code}`) : bi(`#${n}`, `č. ${n}`), approx: prec !== 'exact' });
  const WSET = { Landmarks: 'Památky', Curiosities: 'Kuriozity', Sculptures: 'Sochy', 'Peewees Billboards': 'Billboardy Peewees', 'No Flusher Tags': 'Značky No Flusher' };
  for (const [set, n, name, area, en, cs] of read('waink.tsv')) add('waink', areaId(area), name, en ? bi(en, cs) : null, { sub: bi(`${set} #${n}`, `${WSET[set] || set} č. ${n}`) });
  const ASET = { Buckets: ['Bucket', 'Kbelíky'], Fridges: ['Fridge', 'Lednice'], Armchairs: ['Armchair', 'Křesla'], Containers: ['Container', 'Kontejnery'], Cones: ['Cone', 'Kužely'], Chairs: ['Chair', 'Židle'], Pallets: ['Pallet', 'Palety'], Mattresses: ['Mattress', 'Matrace'], Tires: ['Tires', 'Pneumatiky'], Wheels: ['Wheel', 'Kola'], TVs: ['TV', 'Televize'] };
  for (const [set, n, obj, area] of read('ahol.tsv')) { const a = areaId(area); if (!ASET[set]) throw new Error('Neznámá sada AHOL ' + set); add('ahol', a, obj || `${ASET[set][0]} #${n}`, null, { sub: bi(`${set} #${n}`, `${ASET[set][1]} č. ${n}`), approx: AREAS[a]?.[4] === 1 }); }
  for (const [type, n, name, county, area] of read('stunts.tsv')) add({ jump: 'stuntjumps', base: 'basejumps', knife: 'knifeflights' }[type], areaId(area, county), name, null, { sub: bi(`#${n}`, `č. ${n}`), approx: !area });
  for (const [, n, name, county, area] of read('bridges.tsv')) add('bridges', areaId(area, county), name, null, { sub: bi(`#${n}`, `č. ${n}`), approx: !area });
  for (const [n, title, area] of read('bookswaps.tsv')) add('magazines', areaId(area), title, null, { sub: bi(`Book swap #${n}`, `Výměna knih č. ${n}`) });
  for (const [n, name, county, area] of read('underwater.tsv')) add('underwater', areaId(area, county), name, null, { sub: bi(`#${n}`, `č. ${n}`), approx: !area });
  const POILAYER = { game: 'game', fish: 'fishing', hunt: 'hunting', rare: 'rarevehicles', safehouse: 'safehouses', garage: 'garages', ammunation: 'ammunation', bank: 'banks', pawn: 'pawn', payday: 'payday', modshop: 'modshops', tattoo: 'tattoo', clothing: 'clothing', barbers: 'barbers', paynspray: 'paynspray', carwash: 'carwash', gas: 'gas', store: 'stores', liquor: 'liquor', food: 'food', cafe: 'cafes', fastfood: 'fastfood', pool: 'pool', golf: 'golf', range: 'ranges', race: 'races', gym: 'gyms', fence: 'fences', aircraft: 'aircraft', train: 'trains', marina: 'marinas', moses: 'moses', nightlife: 'nightlife', secret: 'secrets', landmark: 'landmarks', weapon: 'weapons' };
  for (const [kind, name, area, county, en, cs] of read('pois.tsv')) { const a = /County$/.test(area) && !AREAS[norm(area).replace(/ /g, '-')] ? areaId('', area.replace(' County', '')) : areaId(area, county); add(POILAYER[kind], a, name, bi(en, cs), { approx: /County$/.test(area) }); }
  // kontrola: unikátní id, známé vrstvy
  const ids = new Set(); for (const it of items) { if (ids.has(it.id)) throw new Error('Duplicitní id položky mapy ' + it.id); ids.add(it.id); if (!LAYERS.some((l) => l.id === it.layer)) throw new Error('Neznámá vrstva ' + it.layer); }
  for (const l of LAYERS) { l.known = items.filter((i) => i.layer === l.id).length; }
  // umístění na oficiální mapě: pojmenované místo z popisu, jinak spirála kolem středu oblasti (přibližné)
  // řetězce (stejný název víckrát ve vrstvě obchodů): nepřichytávat k jedinému pojmenovanému místu v jiné oblasti
  const CHAINL = new Set(['clothing', 'barbers', 'paynspray', 'carwash', 'gas', 'stores', 'food', 'cafes', 'fastfood']); const tcount = {};
  for (const it of items) if (CHAINL.has(it.layer)) { const k = it.layer + '|' + (typeof it.title === 'string' ? it.title : it.title?.en); tcount[k] = (tcount[k] || 0) + 1; }
  for (const it of items) if (CHAINL.has(it.layer) && tcount[it.layer + '|' + (typeof it.title === 'string' ? it.title : it.title?.en)] > 1) it.chain = true;
  const spiral = {}; const SP = { 1: 70, 2: 26, 3: 14 }; const chainUsed = {};
  for (const it of items) {
    const g = it.area && GEO[it.area]; const c = g ? g.c : null; const lvl = it.area ? AREAS[it.area][4] : 1;
    const text = [typeof it.title === 'string' ? it.title : it.title?.en, it.desc?.en, it.sub?.en].filter(Boolean).join(' ');
    const hit = it.chain ? null : near(text, c, lvl === 1 ? 9000 : lvl === 2 ? 3500 : 2200);
    if (hit) { const k = (spiral['@' + hit.id] = (spiral['@' + hit.id] || 0) + 1) - 1; const a = k * 2.39996, r = k ? 9 * Math.sqrt(k) : 0; it.xy = [Math.round((hit.x + r * Math.cos(a)) * 10) / 10, Math.round((hit.y + r * Math.sin(a)) * 10) / 10]; it.near = hit.name; continue; }
    let loc = it.area && it.layer !== 'ahol' ? nearLocal(text, AREAS[it.area][0], c, lvl) : null;
    if (loc && it.chain) { const ck = it.layer + '|' + (typeof it.title === 'string' ? it.title : it.title?.en) + '|' + loc[0][0]; if (chainUsed[ck]) loc = null; else chainUsed[ck] = it.area; }
    if (loc) { const [r, key] = loc; if (process.env.MAPDBG) console.log(['LOC', it.layer, AREAS[it.area][0], key, '→', r[1], r[2], r[3], '|', text.slice(0, 120)].join(' ')); const [ox, oy] = dirOffset(text, key); const k = (spiral['@' + r[0]] = (spiral['@' + r[0]] || 0) + 1) - 1; const a = k * 2.39996, rr = k ? 9 * Math.sqrt(k) : 0; it.xy = [Math.round((r[4] + ox + rr * Math.cos(a)) * 10) / 10, Math.round((r[5] + oy + rr * Math.sin(a)) * 10) / 10]; it.near = r[1]; continue; }
    if (!c) { it.xy = null; continue; }
    const k = (spiral[it.area] = (spiral[it.area] || 0) + 1) - 1; const a = k * 2.39996; const half = Math.min(g.b[2] - g.b[0], g.b[3] - g.b[1]) / 2;
    const r = Math.min(SP[lvl] * Math.sqrt(k + 0.5), Math.max(60, half * 0.75));
    it.xy = [Math.round((c[0] + r * Math.cos(a)) * 10) / 10, Math.round((c[1] + r * Math.sin(a)) * 10) / 10]; it.spread = true;
  }
  for (const p of PRESETS) for (const id of p.layers) if (!LAYERS.some((l) => l.id === id)) throw new Error('Neznámá vrstva v sadě ' + p.id + ': ' + id);
  return { items, layers: LAYERS, areas: AREAS, counties: COUNTIES, groups: GROUPS, presets: PRESETS, geo: GEO, landmarks: LMK };
}
