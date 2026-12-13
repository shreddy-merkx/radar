/**
 * Prüfung für den Fahrrad-Filter in localFilter.js.
 *
 * Ausführen:  node test-fahrradfilter.mjs
 *
 * Die Wortlisten sehen harmlos aus und sind es nicht. „auto" steckt in
 * „automatisch" und „Autor", „car" in „Carbon" und „Cargo", „roller" in
 * „Controller", „rad" in „Grad" und „Radio", „giro" in „Girokonto". Ein
 * Fehlgriff wirft echte Fahrradmeldungen weg, und das fällt nie auf -- die
 * Meldung ist dann einfach nicht da.
 *
 * Deshalb: Wer an MOTOR_WORDS, MOTOR_PARTS, BIKE_PARTS oder BIKE_WORDS etwas
 * ändert, lässt vorher und nachher diese Datei laufen.
 */
import { isOffTopic } from './localFilter.js';

/** [Text, soll aussortiert werden?] */
const FAELLE = [
  // --- muss aussortiert werden
  ['Tesla senkt die Preise für das Model Y', true],
  ['Elektroauto-Förderung wird neu aufgelegt', true],
  ['Deutschlandticket wird im Januar teurer', true],
  ['VW streicht 3.000 Stellen im Werk Zwickau', true],
  ['Neue Ladesäulen an der Autobahn A7', true],
  ['MotoGP: Marquez gewinnt in Valencia', true],
  ['E-Scooter-Verleiher zieht sich aus Paris zurück', true],
  ['Mehr Autoverkehr trotz ÖPNV-Ausbau, zeigt Studie', true],
  ['Autogipfel im Kanzleramt ohne Ergebnis', true],
  ['Carsharing-Anbieter verlässt München', true],
  ['Dienstwagenprivileg: Koalition streitet weiter', true],
  ['Tempolimit: Studie sieht kaum Effekt', true],
  ['Girokonto-Vergleich für Autokäufer', true],
  ['Radio Bremen berichtet über neue Dienstwagenregel', true],
  ['A crucial update for Tesla owners', true],
  ['Parkhaus wird zum Carsharing-Hub', true],

  // --- muss bleiben: Fahrrad trotz Autowort
  ['Autofahrer überholt Radfahrer zu eng — Urteil', false],
  ['Neue StVO: Was sich für Radfahrer ändert', false],
  ['Fahrradträger fürs Auto im Vergleichstest', false],
  ['Mountainbiker vs. Motorradfahrer: Streit um Trails', false],
  ['Velodrom statt Parkplatz: Stadt plant Bahn', false],
  ['Das Rad neu erfunden? Auto-Ingenieur baut Antrieb', false],
  ['Bei 30 Grad Hitze: Autofahrer und Radler im Stau', false],
  ['Tesla-Mitarbeiter bauen Fahrradträger selbst', false],

  // --- muss bleiben: gar kein Autowort
  ['Pogacar gewinnt die 14. Etappe nach Soloflucht', false],
  ['Lastenrad-Förderung wird verlängert', false],
  ['Rohloff Speedhub bekommt einen 15. Gang', false],
  ['Shimano stellt neue XT-Gruppe vor', false],
  ['Carbon-Laufräder im Test: Acht Modelle', false],
  ['Automatische Schaltung von Shimano im Dauertest', false],
  ['Der Controller des Bosch-Motors bekommt ein Update', false],
  ['25 Grad und Rückenwind: Die schönste Tour des Jahres', false],
  ['Recycling von Carbonrahmen wird Pflicht', false],
  ['Kettenblatt aus Carbon im Dauertest', false],
  ['Trekkingrad mit Nabendynamo und Schutzblech', false],
  ['Neue Fiets-Infrastruktur in Utrecht', false],
  ['Giro d’Italia startet in Albanien', false],
  ['UCI ändert die Regeln für Zeitfahrräder', false],
  ['Insolvenz: Fahrradhersteller stellt Antrag', false],
  ['Red Bull Rampage: Die Line von Brandon Semenuk', false],

  /*
   * Niederländische Namen. Hier ist der Filter schon einmal hereingefallen:
   * „van" stand als Fahrzeug in der Autoliste, und prompt verschwanden Videos
   * von Ryan Van Duzer und Bas van Steenbergen. Nie wieder aufnehmen.
   */
  ['Mathieu van der Poel gewinnt den Sprint', false],
  ['Wout van Aert fährt am Berg davon', false],
  ['Ryan Van Duzer: Erste Fahrt mit dem Prototyp', false],
  ['Bas van Steenbergen baut sein Bike um', false],
  ['Annemiek van Vleuten beendet die Karriere', false],
  ['Dylan van Baarle wechselt das Team', false],
];

let fehler = 0;
for (const [text, soll] of FAELLE) {
  const ist = isOffTopic(text);
  if (ist !== soll) {
    fehler += 1;
    console.error(`FALSCH — ${ist ? 'aussortiert' : 'durchgelassen'}: ${text}`);
  }
}

if (fehler === 0) {
  console.log(`Alle ${FAELLE.length} Fälle richtig.`);
} else {
  console.error(`\n${fehler} von ${FAELLE.length} falsch.`);
  process.exit(1);
}
