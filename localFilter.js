/**
 * Filtern ohne KI, ohne Konto, ohne Netz. Das ist der Standardmodus.
 *
 * Die Leitidee: Eine Nachricht ist nur so viel wert wie ihre Aktualität.
 * "Wer hat die Etappe gewonnen" ist heute die wichtigste Meldung der Seite und
 * übermorgen Altpapier. Deshalb werden zeitkritische Signale mit einem
 * Frischefaktor multipliziert, zeitlose Signale dagegen nicht.
 */

                                                                        

/** Keine Nachricht. Treffer = fliegt praktisch immer raus. */
const NOISE = [
  'gewinnspiel', 'verlosung', 'gutschein', 'rabatt', 'deal des', 'angebot des',
  'schnäppchen', 'prime day', 'black friday', 'sale:', 'im sale', 'sparen sie',
  'werbung', 'anzeige:', 'gesponsert', 'sponsored', 'advertorial', 'giveaway',
  'discount', 'newsletter', 'jetzt bestellen', 'im preisvergleich', 'coupon',
  'affiliate', 'best deals', 'deals of the', 'save up to', 'win a ',
];

/** Formate, die selten neue Information tragen. Leichter Abzug. */
const WEAK_FORMAT = [
  'podcast', 'kolumne', 'kommentar:', 'meinung:', 'leserbrief', 'bildergalerie',
  'tv-programm', 'das war der tag', 'wochenrückblick', 'weekly recap',
  'die besten', 'best of', 'buyer\'s guide', 'kaufberatung', 'archiv',
];

/**
 * ZEITKRITISCH. Voller Bonus nur, wenn die Meldung frisch ist.
 * Genau das, was Atze wollte: Etappensieg von gestern ja, von letzter Woche nein.
 */
const TIME_CRITICAL                          = [
  // Rennergebnisse
  ['gewinnt', 34], ['siegt', 34], ['sieg', 26], ['wins', 34], ['victory', 26],
  ['etappe', 30], ['stage ', 26], ['zeitfahren', 22], ['sprint', 18],
  ['podium', 20], ['weltmeister', 30], ['world champion', 30], ['titel', 18],
  ['ergebnis', 20], ['results', 20], ['klassement', 20], ['gelbes trikot', 28],
  ['yellow jersey', 28], ['final', 16], ['qualifying', 16], ['world cup', 22],
  // Stürze, Verletzungen, Ausfälle
  ['gestürzt', 32], ['sturz', 30], ['crash', 30], ['verletzt', 32],
  ['injury', 30], ['gebrochen', 34], ['broken', 30], ['aufgegeben', 28],
  ['abandons', 28], ['ausgestiegen', 24], ['out of the', 20],
  // Produktvorstellungen
  ['vorgestellt', 30], ['launch', 26], ['launches', 26], ['premiere', 22],
  ['erste fahrt', 24], ['first ride', 24], ['first look', 24], ['unveil', 26],
  ['neue ', 14], ['neuer ', 14], ['neues ', 14], ['neuen ', 14],
  ['introduces', 24], ['releases', 24], ['announce', 22], ['ab sofort', 20],
  // Personalien
  ['transfer', 26], ['wechselt', 26], ['verpflichtet', 24], ['signs', 24],
  ['tritt zurück', 26], ['retires', 24], ['gesperrt', 30], ['doping', 32],
];

/**
 * Deutsche Trennverben lassen sich mit einfacher Wortsuche nicht fassen:
 * "Bosch stellt einen neuen Motor vor" enthält weder "vorgestellt" noch
 * "Vorstellung". Deshalb zusätzlich ein paar Muster.
 */
const TIME_CRITICAL_PATTERNS                          = [
  [/\bstellt\b.{0,60}\bvor\b/, 30], // stellt ... vor
  [/\bbringt\b.{0,60}\b(auf den markt|heraus|an den start)\b/, 26],
  [/\bkommt\b.{0,60}\bauf den markt\b/, 24],
  [/\bfährt\b.{0,40}\b(sieg|bestzeit)\b/, 26],
  [/\bholt\b.{0,40}\b(sieg|titel|gold)\b/, 30],
  [/\bsagt\b.{0,40}\bab\b/, 20], // sagt ... ab
  [/\bfällt\b.{0,40}\baus\b/, 26], // fällt ... aus
  [/\bsteigt\b.{0,40}\baus\b/, 24], // steigt ... aus
  [/\bruft\b.{0,60}\bzurück\b/, 40], // ruft ... zurück (Rückruf!)
];

/** ZEITLOS. Bonus unabhängig vom Alter -- ein guter Test bleibt ein guter Test. */
const EVERGREEN                          = [
  ['rückruf', 40], ['recall', 40], ['sicherheitswarnung', 38],
  ['urteil', 20], ['gericht', 16], ['gesetz', 22], ['stvo', 22],
  ['verordnung', 16], ['verboten', 18], ['pflicht', 14], ['regulation', 16],
  ['studie', 14], ['insolvenz', 26], ['übernahme', 20], ['übernimmt', 18],
  ['acquisition', 20], ['im test', 16], ['test:', 16], ['testbericht', 16],
  ['review', 12], ['getestet', 16], ['langzeittest', 18], ['vergleich', 10],
  ['diebstahl', 12], ['gehackt', 16],
];

/** Themen-Erkennung. Wichtig für breite Quellen, die alles mischen. */
const TOPIC_WORDS                            = {
  road: ['tour de france', 'giro', 'vuelta', 'etappe', 'stage', 'peloton', 'uci', 'worldtour', 'klassiker', 'monument', 'zeitfahren', 'rennrad', 'road race', 'criterium', 'pogacar', 'vingegaard', 'evenepoel', 'van der poel', 'van aert'],
  gravity: ['downhill', 'enduro', 'freeride', 'slopestyle', 'dirt jump', 'trail', 'singletrack', 'mtb', 'mountainbike', 'mountain bike', 'world cup dh', 'fullface', 'federgabel', 'dämpfer', 'hardtail', 'whistler', 'red bull rampage'],
  ebike: ['e-bike', 'ebike', 'pedelec', 'e-mtb', 'emtb', 'akku', 'battery', 'motor', 'reichweite', 'range', 's-pedelec', 'mittelmotor', 'wattstunden', 'bosch performance', 'shimano ep', 'drive unit'],
  tech: ['schaltung', 'groupset', 'laufrad', 'wheelset', 'rahmen', 'frameset', 'carbon', 'bremse', 'brake', 'reifen', 'tyre', 'tire', 'sattel', 'lenker', 'kette', 'kassette', 'powermeter', 'wattmesser', 'garmin', 'wahoo', 'komponente'],
  gravel: ['gravel', 'bikepacking', 'radreise', 'touring', 'adventure', 'unbound', 'schotter', 'randonneur', 'ultracycling', 'divide'],
  urban: ['radweg', 'radverkehr', 'radentscheid', 'fahrradstraße', 'infrastruktur', 'stadtrat', 'verkehrswende', 'pendel', 'commut', 'lastenrad', 'cargo bike', 'cargobike', 'abstellanlage', 'leihrad', 'bike share', 'radschnellweg', 'unfall', 'stvo'],
  scene: ['vlog', 'edit', 'video', 'youtube', 'behind the scenes', 'q&a', 'challenge'],
  industry: ['insolvenz', 'übernahme', 'acquisition', 'umsatz', 'revenue', 'quartal', 'geschäftsjahr', 'händler', 'retailer', 'lieferkette', 'supply chain', 'zoll', 'tariff', 'entlassungen', 'layoffs', 'ceo'],
  belt: [],
};

/**
 * Riemenantrieb, Nabenschaltung, Getriebe -- Atzes eigene Rubrik.
 *
 * Warum das eine Sonderbehandlung braucht und nicht einfach eine weitere Zeile
 * in TOPIC_WORDS ist: `detectTopic` zählt Treffer und lässt das Thema mit den
 * meisten gewinnen. Eine Meldung wie „Neues Lastenrad mit Gates Carbon Drive
 * und Enviolo-Nabe" trifft `urban` zweimal und Riemen einmal -- sie landete
 * also unter Alltag, und die Riemen-Rubrik bliebe für immer leer. Genau das
 * wollte Atze nicht. Deshalb ist ein Treffer hier ein **Überstimmen**: Wo
 * Riemen oder Getriebe vorkommt, gehört die Meldung in diese Rubrik.
 *
 * Das funktioniert nur, weil jeder Begriff hier eindeutig ist. Der Abgleich
 * ist reine Teilstring-Suche, und damit ist die Auswahl heikler, als sie
 * aussieht. Diese Begriffe wurden **absichtlich weggelassen**:
 *
 * - `pinion` -- steckt in „opinion". Nur mit Zusatz aufgenommen.
 * - `gates`  -- steckt in „delegates", „tailgates", und es gibt Bill Gates.
 *               Nur als „gates carbon"/„gates cdx".
 * - `igh`    -- steckt in „high", „light", „eight". Unbrauchbar.
 * - `belt`   -- allein zu breit (Sicherheitsgurt, Gürtel). Nur mit „drive".
 * - `riemen` -- allein mehrdeutig: auch Pedalriemen und Schulterriemen.
 *               Nur die Zusammensetzungen.
 * - `nexus`  -- allein zu breit. Nur als „shimano nexus".
 *
 * Wer hier etwas ergänzt, prüft zuerst, ob das Wort in einem anderen Wort
 * steckt. Ein Fehlgriff füllt eine bewusst schmale Rubrik mit Unsinn, und
 * das fällt lange nicht auf, weil hier ohnehin selten etwas steht.
 */
export const BELT_TERMS           = [
  // Riemen
  'riemenantrieb',
  'zahnriemen',
  'riemenscheibe',
  'riemenspanner',
  'riemengetrieben',
  'belt drive',
  'belt-drive',
  'belt driven',
  'belt-driven',
  'carbon drive',
  'gates carbon',
  'gates cdx',
  // Nabenschaltung
  'nabenschaltung',
  'nabengetriebe',
  'getriebeschaltung',
  'internally geared hub',
  'hub gear',
  'rohloff',
  'speedhub',
  'alfine',
  'shimano nexus',
  'enviolo',
  'nuvinci',
  'kindernay',
  // Tretlagergetriebe
  'tretlagergetriebe',
  'pinion getriebe',
  'pinion gearbox',
  'pinion drive',
  'pinion smart',
  'effigear',
  'gearbox',
];

/** Kommt Riemen oder Getriebe in diesem Text vor? */
export function mentionsBelt(text        )          {
  const haystack = text.toLowerCase();
  return BELT_TERMS.some((term) => haystack.includes(term));
}


/* ------------------------------------------------- Kein Fahrrad, kein Radar

   Atze am 31.10.2026: „Die App zeigt unfassbar viel Autonews. Das ist falsch.
   Ich brauche ausschließlich Fahrradnews."

   Zwei Ursachen. Die eine war ein Fehler in der App (Quellen, die absichtlich
   aus sein sollten, liefen trotzdem mit -- siehe app.js). Die andere ist
   unvermeidbar: Breite Quellen wie Zukunft Mobilität, der ADFC oder eine
   Google-News-Suche schreiben über Verkehr, und Verkehr ist zum größten Teil
   Auto. Die Quelle deswegen abzuschalten wäre falsch -- sie bringt auch die
   besten Radverkehrsmeldungen.

   Also wird nicht die Quelle gesiebt, sondern die einzelne Meldung.

   Die Regel ist bewusst eng: Aussortiert wird nur, was ein eindeutiges
   Autowort enthält **und kein einziges Fahrradwort**. Alles andere bleibt.

   - „Autofahrer überholt Radfahrer zu eng"        -> bleibt (Radfahrer)
   - „Neue Förderung für Lastenräder"              -> bleibt (Lastenräder)
   - „Pogacar gewinnt die 14. Etappe"              -> bleibt (kein Autowort)
   - „Tesla senkt Preise für das Model Y"          -> fliegt raus
   - „Deutschlandticket wird teurer"               -> fliegt raus

   Lieber eine Automeldung zu viel durchlassen als eine Radmeldung
   wegzuwerfen. Deshalb steht im Protokoll des Einsammelns, was aussortiert
   wurde -- wer dort etwas Falsches findet, streicht hier ein Wort.
*/

/**
 * Eindeutige Autowörter. Jedes steht in \b…\b, sucht also ganze Wörter:
 * sonst steckt „auto" in „automatisch", „roller" in „controller" und „car"
 * in „carbon" -- und der Filter würde genau die Technikmeldungen wegwerfen,
 * um die es hier geht.
 */
const MOTOR_WORDS = [
  // Fahrzeug und Antrieb
  'auto', 'autos', 'pkw', 'lkw', 'suv', 'limousine', 'kombi',
  'verbrenner', 'diesel', 'benzin', 'benziner', 'hybridauto',
  'elektroauto', 'elektroautos', 'e-auto', 'e-autos', 'elektrofahrzeug',
  'car', 'cars', 'truck', 'trucks', 'sedan', 'minivan',
  /*
   * `van` stand hier und musste wieder raus. Im Radsport heißt die halbe
   * Startliste so: van der Poel, van Aert, van Vleuten, van Baarle, van
   * Steenbergen, Van Duzer. Der Filter hat im Test prompt Videos von Ryan Van
   * Duzer und Bas van Steenbergen weggeworfen. Nie wieder aufnehmen.
   */
  // Umfeld
  'autobahn', 'autoverkehr', 'autoindustrie', 'autohersteller', 'autohaus',
  'autofahrer', 'autofahrerin', 'autobauer', 'autogipfel', 'dienstwagen',
  'führerschein', 'kfz', 'tüv', 'ladesäule', 'ladesäulen', 'tankstelle',
  'motorist', 'motorists', 'motorway', 'highway', 'freeway', 'carpark',
  // Marken
  'tesla', 'volkswagen', 'vw', 'bmw', 'mercedes', 'porsche', 'audi', 'opel',
  'toyota', 'hyundai', 'stellantis', 'rivian', 'cupra', 'skoda', 'škoda',
  // Motorisierte Zweiräder und Roller
  'motorrad', 'motorräder', 'motorcycle', 'moped', 'mofa', 'roller',
  'e-scooter', 'escooter', 'tretroller', 'scooter', 'scooters',
  // Motorsport
  'formel 1', 'formula 1', 'motogp', 'nascar', 'rallye',
  // Öffentlicher Verkehr -- auch das ist keine Fahrradnachricht
  'öpnv', 'straßenbahn', 'nahverkehr', 'deutschlandticket',
];

/**
 * Fahrradwörter, Teil 1: Wortbestandteile.
 *
 * Deutsch setzt zusammen. „Fahrradträger", „Mountainbike", „Radwegebau" --
 * eine Suche nach ganzen Wörtern findet davon keines. Diese Liste wird
 * deshalb als Wortbestandteil gesucht, und jeder Eintrag ist daraufhin
 * ausgesucht, dass er in keinem harmlosen anderen Wort steckt.
 *
 * Nicht aufgenommen, weil sie als Bestandteil danebengreifen:
 *   `rad`    -- steckt in Grad, Radio, Konrad, radikal. Steht unten.
 *   `giro`   -- steckt in Girokonto. Steht unten.
 *   `uci`    -- steckt in crucial. Steht unten.
 *   `cycle`  -- steckt in recycle. Nur `cycling`, `cyclist`, `bicycle`.
 */
const BIKE_PARTS = [
  'fahrrad', 'radfahr', 'radweg', 'radverkehr', 'radsport', 'radrenn',
  'radtour', 'radreise', 'radschnellweg', 'radentscheid', 'radler',
  'radprofi', 'radteam', 'radstation', 'radstreifen',
  'rennrad', 'lastenrad', 'laufrad', 'leihrad', 'liegerad', 'faltrad',
  'hollandrad', 'tourenrad', 'stadtrad', 'kinderrad', 'trekkingrad',
  'bike', 'pedelec', 'velo', 'vélo', 'mountainbik',
  'cycling', 'cyclist', 'bicycle', 'bicicleta', 'fiets',
  'gravel', 'peloton', 'downhill', 'enduro', 'singletrack',
  'tour de france', 'worldtour', 'etappe',
  'schaltung', 'tretlager', 'kettenblatt', 'sattelstütze', 'federgabel',
  'schutzblech', 'gepäckträger', 'nabendynamo',
];

/**
 * Fahrradwörter, Teil 2: nur als ganzes Wort. Siehe oben, warum.
 */
const BIKE_WORDS = ['rad', 'räder', 'rads', 'rades', 'mtb', 'uci', 'giro', 'vuelta'];

/**
 * Autowörter, Teil 2: Wortbestandteile.
 *
 * Auch die Autoseite setzt zusammen -- „Carsharing", „Dienstwagenregelung",
 * „Verbrennungsmotor". Nach ganzen Wörtern zu suchen findet davon keines.
 * `car` steht hier bewusst **nicht** als Bestandteil: es steckt in Carbon und
 * Cargo, also in zwei der wichtigsten Fahrradwörter überhaupt.
 */
const MOTOR_PARTS = [
  'carsharing', 'car-sharing', 'carpool', 'carport', 'ride-hailing',
  'dienstwagen', 'firmenwagen', 'geländewagen', 'lieferwagen',
  'verbrennungsmotor', 'elektroauto', 'hybridantrieb', 'abgasnorm',
  'parkhaus', 'parkplatzpflicht', 'tempolimit', 'maut',
];

/**
 * „Auto" als Wortanfang -- und zwar ausgerechnet das ist heikel. „Autokäufer",
 * „Autozulieferer", „Autogipfel" sollen greifen; „automatisch", „autonom" und
 * „Autor" dürfen es auf keinen Fall. Deshalb der Ausschluss dahinter.
 *
 * Mit `r` fällt auch „Autorennen" durch das Raster. Das ist der Preis dafür,
 * dass „Autor" und „Autorität" nicht jede zweite Meldung aussortieren --
 * und Autorennen stehen in Fahrradfeeds ohnehin so gut wie nie.
 */
const AUTO_PREFIX = /(?<![\p{L}\p{N}])auto(?!mat|nom|r|biograf|didakt|fokus|gramm|klav|suggest)/iu;

/** Ein Wort als ganzes Wort suchen -- einmal gebaut, nicht bei jeder Meldung. */
function wordList(words             )         {
  const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  // Unicode-Grenzen von Hand: \b kennt ä, ö, ü und ß nicht als Buchstaben.
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${escaped.join('|')})(?![\\p{L}\\p{N}])`, 'iu');
}

const MOTOR_WORD_RE = wordList(MOTOR_WORDS);
const MOTOR_PART_RE = new RegExp(
  MOTOR_PARTS.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'iu');
const BIKE_WORD_RE = wordList(BIKE_WORDS);
const BIKE_PART_RE = new RegExp(
  BIKE_PARTS.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'iu');

/**
 * Gehört diese Meldung nicht auf eine Fahrrad-Frontpage?
 *
 * Nur wahr, wenn ein Autowort vorkommt und kein Fahrradwort.
 */
export function isOffTopic(text        )          {
  const haystack = String(text ?? '');
  const motor = MOTOR_WORD_RE.test(haystack)
    || MOTOR_PART_RE.test(haystack)
    || AUTO_PREFIX.test(haystack);
  if (!motor) return false;
  return !BIKE_PART_RE.test(haystack) && !BIKE_WORD_RE.test(haystack);
}

/** Standardsätze, die CMS an jeden Feed-Text hängen. */
const BOILERPLATE = [
  /Der Beitrag\s.*?erschien zuerst auf.*$/i,
  /The post\s.*?appeared first on.*$/i,
  /Dieser Artikel .*?erschien zuerst.*$/i,
  /Weiterlesen\s*(auf|bei)?.*$/i,
  /Read more.*$/i,
  /Continue reading.*$/i,
  /\[…\]\s*$/,
  /\.\.\.\s*$/,
];

/** YouTube-Beschreibungen sind zur Hälfte Links und Sponsorenblöcke. */
const VIDEO_JUNK = [
  /https?:\/\/\S+/g,
  /\b(subscribe|abonniere|abonnieren|instagram|tiktok|facebook|twitter|patreon|merch|discount code|use code|shop here|link in)\b.*$/gi,
  /#\w+/g,
];

function clean(text        , kind             = 'article')         {
  let out = text;
  for (const pattern of BOILERPLATE) out = out.replace(pattern, '');
  if (kind === 'video') {
    for (const pattern of VIDEO_JUNK) out = out.replace(pattern, ' ');
  }
  return out.replace(/\s+/g, ' ').trim();
}

function excerptSentences(text        , kind            , maxChars = 240)         {
  const cleaned = clean(text, kind);
  if (!cleaned) return '';
  if (cleaned.length <= maxChars) return cleaned;

  const sentences = cleaned.match(/[^.!?]+[.!?]+/g) ?? [];
  let out = '';
  for (const sentence of sentences) {
    if ((out + sentence).length > maxChars) break;
    out += sentence;
  }
  if (out.trim().length > 40) return out.trim();

  const cut = cleaned.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim() + ' …';
}

function detectTopic(haystack        , fallback         )          {
  // Riemen und Getriebe überstimmen die Trefferzählung -- Begründung bei
  // BELT_TERMS. Ohne das bliebe die Rubrik dauerhaft leer.
  if (mentionsBelt(haystack)) return 'belt';

  let best          = fallback;
  let bestHits = 0;
  (Object.keys(TOPIC_WORDS)             ).forEach((topic) => {
    const hits = TOPIC_WORDS[topic].filter((word) => haystack.includes(word)).length;
    // Bei Gleichstand gewinnt das Thema der Quelle.
    if (hits > bestHits) {
      bestHits = hits;
      best = topic;
    }
  });
  return bestHits > 0 ? best : fallback;
}

/**
 * Frischefaktor für zeitkritische Signale: 1.0 taufrisch, 0 nach drei Tagen.
 * Das ist der Hebel hinter "nur, wenn es top aktuell ist".
 */
export function freshnessFactor(publishedAt               , now        )         {
  if (!publishedAt) return 0.35;
  const hours = (now - publishedAt) / 3600_000;
  if (hours <= 12) return 1;
  if (hours <= 36) return 0.6;
  if (hours <= 72) return 0.25;
  return 0;
}

export function scoreItem(item         , now = Date.now())         {
  const title = item.title.toLowerCase();
  const haystack = `${title} ${item.excerpt.toLowerCase()}`;
  let score = 50;

  if (NOISE.some((word) => haystack.includes(word))) score -= 60;
  if (WEAK_FORMAT.some((word) => title.includes(word))) score -= 14;

  // Zeitkritische Signale, gewichtet nach Frische.
  const fresh = freshnessFactor(item.publishedAt, now);
  for (const [word, bonus] of TIME_CRITICAL) {
    if (title.includes(word)) score += bonus * fresh;
    else if (haystack.includes(word)) score += (bonus / 3) * fresh;
  }
  for (const [pattern, bonus] of TIME_CRITICAL_PATTERNS) {
    if (pattern.test(title)) score += bonus * fresh;
    else if (pattern.test(haystack)) score += (bonus / 3) * fresh;
  }

  // Zeitlose Signale.
  for (const [word, bonus] of EVERGREEN) {
    if (title.includes(word)) score += bonus;
    else if (haystack.includes(word)) score += bonus / 3;
  }

  // Grundaktualität, unabhängig vom Inhalt.
  if (item.publishedAt) {
    const hours = (now - item.publishedAt) / 3600_000;
    if (hours < 3) score += 22;
    else if (hours < 12) score += 15;
    else if (hours < 24) score += 8;
    else if (hours > 96) score -= 14;
  } else {
    score -= 8;
  }

  /**
   * Videos und Forenbeiträge sind Szene, aber selten Aufmacher: Bei gleicher
   * Meldung trägt der Artikel mehr Information als das Video -- diese
   * Rangfolge bleibt unter allen Umständen erhalten.
   *
   * Zusätzlich altern sie schneller. Bei einem Video *ist* das Erscheinen die
   * Nachricht: Ein Upload von heute Morgen ist interessant, derselbe von
   * letzter Woche nicht mehr. Der Abzug wächst deshalb, sobald die Frische
   * nachlässt -- er wird aber nie zum Bonus.
   */
  if (item.kind === 'video') score -= 8 + 14 * (1 - fresh);
  if (item.kind === 'community') score -= 16 + 10 * (1 - fresh);

  // Ein Bild macht eine Meldung nicht wichtiger, aber die Seite besser.
  if (item.image) score += 3;

  if (item.excerpt.length < 80) score -= 10;
  if (item.title.length < 25) score -= 6;
  if (/^\d+\s/.test(item.title)) score -= 8;
  if ((item.title.match(/[!?]/g) ?? []).length > 1) score -= 6;

  // Bewusst kein Deckel bei 100: Bei über 90 Quellen erreichen sonst zu viele
  // starke Meldungen denselben Wert und die Reihenfolge wird zufällig.
  // Der Wert wird nirgends angezeigt, er dient nur dem Sortieren.
  return Math.max(0, Math.round(score));
}

/**
 * Reihum durch die Quellen, damit ein sehr aktiver Feed die Frontpage nicht
 * allein füllt. Innerhalb jeder Quelle zählt die Bewertung.
 */
function interleaveBySource(items              , limit        )               {
  const bySource = new Map                      ();
  for (const item of items) {
    const list = bySource.get(item.sourceName) ?? [];
    list.push(item);
    bySource.set(item.sourceName, list);
  }
  for (const list of bySource.values()) list.sort((a, b) => b.score - a.score);

  const queues = [...bySource.values()];
  const out               = [];
  let round = 0;
  while (out.length < limit) {
    let added = false;
    for (const queue of queues) {
      const next = queue[round];
      if (!next) continue;
      out.push(next);
      added = true;
      if (out.length >= limit) break;
    }
    if (!added) break;
    round += 1;
  }
  return out.sort((a, b) => b.score - a.score);
}

export function toDigestItem(item         , now = Date.now())             {
  const haystack = `${item.title} ${item.excerpt}`.toLowerCase();
  return {
    id: item.id,
    headline: clean(item.title, item.kind),
    summary: excerptSentences(item.excerpt, item.kind),
    topic: detectTopic(haystack, item.topic),
    score: scoreItem(item, now),
    link: item.link,
    sourceName: item.sourceName,
    publishedAt: item.publishedAt,
    originalTitle: item.title,
    lang: item.lang,
    kind: item.kind,
    image: item.image,
    sourceId: item.sourceId,
    /* Weitere Quellen, die dieselbe Meldung haben -- siehe bundleDuplicates. */
    also: Array.isArray(item.also) ? item.also : null,
    /* Nur bei Videos, und nur wenn ein YouTube-Schlüssel hinterlegt ist. */
    seconds: item.seconds ?? null,
    views: item.views ?? null,
  };
}

/* ------------------------------------------------- Dieselbe Meldung, dreimal

   199 Quellen schreiben über dasselbe Rennen. Die Entdopplung in rss.mjs
   greift nur bei fast gleichlautenden Überschriften -- „Pogačar gewinnt
   Etappe 14" und „Soloflucht: Pogačar schlägt zu" bleiben zwei Karten, und die
   Frontpage erzählt dieselbe Geschichte dreimal.

   Deshalb hier ein zweiter, gröberer Durchgang: Nicht die Zeichenfolge wird
   verglichen, sondern die Wörter, die etwas bedeuten. Teilen sich zwei
   Überschriften genug davon, ist es eine Meldung -- die erste (und damit
   neueste) bleibt stehen, die anderen hängen sich als „auch bei …" an.

   Bewusst streng eingestellt: Zwei Meldungen fälschlich zusammenzuwerfen
   kostet eine Nachricht, die niemand mehr sieht. Zwei stehen zu lassen kostet
   eine Zeile Platz. Der zweite Fehler ist der billigere. */

/** Wörter ohne eigene Aussage -- deutsch, englisch und das übliche Radsport-Füllwerk. */
const STOPWORDS = new Set([
  'aber', 'alle', 'allen', 'aller', 'alles', 'auch', 'auf', 'aus', 'bein', 'beim',
  'dabei', 'dann', 'dass', 'dein', 'dem', 'den', 'der', 'des', 'dich', 'die',
  'dies', 'diese', 'diesem', 'diesen', 'dieser', 'doch', 'durch', 'eine', 'einem',
  'einen', 'einer', 'eines', 'etwa', 'fuer', 'für', 'gegen', 'gibt', 'hier',
  'ihre', 'ihrem', 'ihren', 'immer', 'jetzt', 'kann', 'kein', 'keine', 'mehr',
  'mein', 'mit', 'nach', 'neue', 'neuen', 'neuer', 'neues', 'nicht', 'noch',
  'nur', 'oder', 'ohne', 'schon', 'sehr', 'sein', 'seine', 'sich', 'sind',
  'sondern', 'über', 'ueber', 'und', 'unter', 'viel', 'vom', 'von', 'vor',
  'wann', 'was', 'weil', 'wenn', 'werden', 'wie', 'wieder', 'wird', 'wirklich',
  'wird', 'zum', 'zur', 'zwei',
  'about', 'after', 'again', 'all', 'also', 'and', 'are', 'but', 'can', 'does',
  'for', 'from', 'has', 'have', 'here', 'his', 'how', 'into', 'its', 'just',
  'more', 'most', 'new', 'not', 'now', 'one', 'only', 'our', 'out', 'over',
  'that', 'the', 'their', 'them', 'then', 'there', 'these', 'they', 'this',
  'two', 'was', 'what', 'when', 'where', 'which', 'who', 'why', 'will', 'with',
  'you', 'your',
  'bericht', 'video', 'news', 'test', 'erste', 'ersten', 'erster',
]);

/**
 * Die bedeutungstragenden Wörter einer Überschrift. Namen, Marken, Zahlen --
 * genau das, was zwei Berichte über dasselbe Ereignis gemeinsam haben.
 */
export function keyWords(title        )              {
  const words = String(title ?? '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .split(' ')
    /* Zahlen ab zwei Stellen zählen mit: Etappennummern, Modelljahre und
       Stückzahlen sind oft das Einzige, was zwei Berichte eindeutig
       verbindet („14. Etappe", „GRX 2027"). */
    .filter((word) => (word.length >= 4 || (word.length >= 2 && /^\d+$/.test(word)))
      && !STOPWORDS.has(word));
  return new Set(words);
}

/**
 * Wie stark sich zwei Wortmengen überschneiden, gemessen an der kleineren.
 * Absichtlich nicht Jaccard: „Pogačar gewinnt Etappe 14" (4 Wörter) und
 * „Tour de France: Tadej Pogačar gewinnt die 14. Etappe nach Soloflucht"
 * (8 Wörter) gehören zusammen, obwohl Jaccard dabei nur auf 0,5 käme.
 */
function overlap(a             , b             )         {
  const smaller = a.size <= b.size ? a : b;
  const larger = smaller === a ? b : a;
  let hits = 0;
  for (const word of smaller) if (larger.has(word)) hits += 1;
  return { share: hits / Math.max(1, smaller.size), hits };
}

/** Zwei Tage. Was eine Woche auseinanderliegt, ist nicht dieselbe Meldung. */
const BUNDLE_WINDOW_MS = 48 * 3600 * 1000;
/** Anteil gemeinsamer Wörter, ab dem es dieselbe Meldung ist. */
const BUNDLE_SHARE = 0.6;
/** Zusätzlich nötig: so viele gemeinsame Wörter. Verhindert Zufallstreffer. */
const BUNDLE_MIN_HITS = 3;
/** So viele Zweitquellen werden pro Meldung aufgehoben. */
const BUNDLE_MAX_ALSO = 6;

/**
 * Fasst Meldungen über dasselbe Ereignis zusammen.
 *
 * Erwartet die Liste in der Reihenfolge, in der sie am Ende erscheinen soll
 * (bei Radar: neueste zuerst). Die erste Meldung einer Gruppe bleibt stehen
 * und bekommt ein Feld `also` mit den anderen -- vollständig genug, dass die
 * App eine davon anzeigen kann, wenn die Hauptquelle abgeschaltet ist.
 */
export function bundleDuplicates(items          )             {
  const kept             = [];
  const keys                = [];

  for (const item of items) {
    /*
     * Nur Artikel werden gebündelt.
     *
     * Bei Nachrichten ist „dasselbe Thema" dieselbe Meldung -- fünf Magazine
     * berichten über ein Rennen. Bei Videos und Forenbeiträgen stimmt das
     * nicht: „GCN: 5 Fehler beim Gravel" und „GMBN: 5 Fehler beim Gravel" sind
     * zwei verschiedene Filme von zwei Leuten, auch wenn die Überschriften sich
     * gleichen. Sie zusammenzuwerfen würde einen davon unsichtbar machen.
     */
    if (item.kind !== 'article') {
      kept.push(item);
      keys.push(null);
      continue;
    }

    const words = keyWords(item.title);
    let merged = false;

    if (words.size >= BUNDLE_MIN_HITS) {
      /* Rückwärts: Die zeitlich nächsten Kandidaten stehen am Ende. */
      for (let i = kept.length - 1; i >= 0; i -= 1) {
        const other = kept[i];
        if (other.publishedAt !== null && item.publishedAt !== null
          && Math.abs(other.publishedAt - item.publishedAt) > BUNDLE_WINDOW_MS) {
          /* Alles davor liegt noch weiter weg -- Suche beenden. */
          break;
        }
        if (keys[i] === null || other.sourceId === item.sourceId) continue;
        const { share, hits } = overlap(words, keys[i]);
        if (share < BUNDLE_SHARE || hits < BUNDLE_MIN_HITS) continue;

        other.also = other.also ?? [];
        if (other.also.length < BUNDLE_MAX_ALSO) {
          other.also.push({
            sourceId: item.sourceId,
            sourceName: item.sourceName,
            title: item.title,
            link: item.link,
            publishedAt: item.publishedAt,
            lang: item.lang,
          });
        }
        merged = true;
        break;
      }
    }

    if (!merged) {
      kept.push(item);
      keys.push(words);
    }
  }

  return kept;
}

export function localDigest(items           , maxItems        )               {
  const now = Date.now();
  return mixDigest(items.map((item) => toDigestItem(item, now)), maxItems);
}

/**
 * Dasselbe wie `localDigest`, nur für Meldungen, die schon aufbereitet sind.
 *
 * Die App braucht beides: Für die Rubrikansicht wandelt sie alle Meldungen
 * einmal um und greift danach mehrfach darauf zu. Sie dafür jedes Mal neu
 * umzuwandeln wäre dieselbe Arbeit zweimal.
 */
export function mixDigest(scored               , maxItems        )               {

  // Alles unter 25 ist mit hoher Wahrscheinlichkeit Werbung oder Füllmaterial.
  const worthKeeping = scored.filter((item) => item.score >= 25);
  const pool = worthKeeping.length >= Math.min(8, scored.length) ? worthKeeping : scored;

  /*
   * Ohne Quote gewinnt reine Bewertung -- und dann besteht die Frontpage aus
   * Rennsport und MTB, weil dort die stärksten Signalwörter stecken. Lastenrad,
   * Gravel, Branche und die Videoszene kämen nie vor. Deshalb bekommt jede
   * Rubrik, die überhaupt etwas zu bieten hat, zuerst ein paar feste Plätze.
   * Der Rest wird nach Bewertung aufgefüllt.
   */
  const byTopic = new Map                       ();
  for (const item of pool) {
    const list = byTopic.get(item.topic) ?? [];
    list.push(item);
    byTopic.set(item.topic, list);
  }

  const topicCount = byTopic.size || 1;
  const minPerTopic = Math.max(1, Math.min(3, Math.floor(maxItems / (topicCount * 1.5))));
  // Keine Rubrik darf mehr als rund ein Drittel der Seite belegen.
  const maxPerTopic = Math.max(minPerTopic + 1, Math.ceil(maxItems * 0.3));

  /**
   * Die Szene-Rubrik bekommt doppelt so viele Mindestplätze wie die anderen.
   *
   * Grund: Videos und Forenbeiträge enthalten fast nie die Signalwörter, aus
   * denen sich eine hohe Bewertung ergibt („Etappe", „Rückruf", „stellt vor").
   * Nach reiner Bewertung landet die Szene deshalb immer exakt auf ihrem
   * Mindestwert -- bei über 60 Kanälen also zwei Kacheln. Das widerspricht der
   * Ansage: „Das soll die Frontpage der Fahrrad-Szene sein", ausdrücklich mit
   * Sam Pilgrim und Danny Hart als Beispielen. Die Bewertung selbst wird dafür
   * nicht verbogen -- ein Video überholt bei gleicher Meldung nie den Artikel.
   * Verändert wird nur, wie viel Platz der Rubrik zusteht.
   */
  const floorFor = (topic         ) =>
    topic === 'scene' ? Math.min(maxPerTopic, minPerTopic * 2) : minPerTopic;

  const reserved               = [];
  const leftovers               = [];
  const used = new Map                 ();
  for (const [topic, list] of byTopic) {
    const ordered = interleaveBySource(list, list.length);
    const take = ordered.slice(0, floorFor(topic));
    reserved.push(...take);
    used.set(topic, take.length);
    leftovers.push(...ordered.slice(take.length));
  }

  // Falls die Quoten allein schon mehr ergeben als erlaubt: nach Wert kürzen.
  if (reserved.length >= maxItems) {
    return reserved.sort((a, b) => b.score - a.score).slice(0, maxItems);
  }

  const ordered = interleaveBySource(leftovers, leftovers.length);
  const filler               = [];
  const overflow               = [];
  for (const item of ordered) {
    if (reserved.length + filler.length >= maxItems) break;
    const count = used.get(item.topic) ?? 0;
    if (count >= maxPerTopic) {
      overflow.push(item);
      continue;
    }
    used.set(item.topic, count + 1);
    filler.push(item);
  }

  // Reichte der gedeckelte Vorrat nicht, wird ohne Deckel aufgefüllt --
  // eine halbleere Seite wäre schlechter als eine leicht schiefe.
  let index = 0;
  while (reserved.length + filler.length < maxItems && index < overflow.length) {
    filler.push(overflow[index++]);
  }

  return [...reserved, ...filler].sort((a, b) => b.score - a.score);
}
