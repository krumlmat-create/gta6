// Jediné místo pro nastavení webu gta6fanpage.com.
// null = prvek se nezobrazí. TODO = doplní Matěj.

export const site = {
  name: 'GTA6 Fanpage',
  url: process.env.SITE_URL || 'https://www.gta6fanpage.com',
  lang: 'cs',
  locale: 'cs_CZ',
  themeColor: '#15122B',
  updated: process.env.SITE_UPDATED || new Date().toISOString().slice(0, 10), // datum sestavení (sitemap, „dní od vydání“)
  releaseDate: '2026-11-19', // GTA VI vyšlo 19. 11. 2026 (PS5, Xbox Series X|S)
};

// Stripe Payment Links (Stripe → Payment Links → vytvořit odkaz). Dokud je null, tlačítko ukáže „brzy“.
export const support = {
  oneTime: null, // TODO např. 'https://buy.stripe.com/xxxx' – jednorázová podpora (zákazník volí částku)
  monthly: null, // TODO např. 'https://buy.stripe.com/yyyy' – měsíční podpora
  email: null,   // TODO kontaktní e-mail webu (např. ahoj@gta6fanpage.com)
};

// Chatbot: na Webglobe běží /api/chat.php (klíč v api/config.php, mimo Git).
// Bez klíče chatbot odpovídá z návodů (vyhledávání + úryvky).
// Na Vercelu běží api/chat.js (/api/chat), na klasickém PHP hostingu server-php/chat.php (/api/chat.php).
export const chat = { endpoint: process.env.VERCEL ? '/api/chat' : '/api/chat.php' };

// Kapitoly = „sjezdy“ na dálnici Leonidy. Pořadí = doporučené čtení. Názvy jsou v src/i18n.mjs (CH).
export const chapterIds = ['zaciname', 'penize', 'pribeh', 'mapa', 'vozidla', 'zbrane', 'policie', 'tajemstvi', 'novinky'];

// Sociální sítě webu. null = odkaz se nezobrazí. Instagram: jen název účtu (bez @), např. 'gta6fanpage'.
// Zobrazí se v hlavičce, šuplíku, patičce, na stránce Podpořit a na konci každého návodu.
export const social = {
  instagram: null, // TODO název Instagramu webu o GTA
};

// Ověření webu ve vyhledávačích. null = značka se nevypíše. Vkládá se jen hodnota atributu content="…".
// Google Search Console je ověřené přes DNS (TXT záznam ve Webglobe), takže google stačí nechat null.
export const verify = {
  google: null,  // <meta name="google-site-verification">
  seznam: null,  // <meta name="seznam-wmt"> – kód z webmaster.seznam.cz (ověření meta značkou)
  bing: null,    // <meta name="msvalidate.01"> – Bing Webmaster Tools
};

// IndexNow – okamžité nahlášení nových a změněných stránek Seznamu a Bingu (bez přihlášení).
// Klíč je veřejný: leží v /<klíč>.txt. Odeslání: node tools/indexnow.mjs (viz README).
export const indexNow = { key: 'd8e51e23f5cdfb8f33df816f98f89268' };
