// Quellen stehen separat in sources.js. Nur gerundete Werte, Einheiten und
// Bezugsgrößen verwenden, die ausdrücklich zur jeweiligen Frage passen.
function f(id, text, value, unit, category, sourceId, note = "") {
  return { id, kind: "fact", text, referenceValue: value, unit, category,
    answer: { value, sourceId, note } };
}

export const factQuestions = [
  // Weltraum: Durchmesser am Äquator, Zeiten in Erdtagen bzw. Erdstunden.
  f("fact-0001", "Wie viele Kilometer beträgt der Durchmesser der Erde am Äquator ungefähr?", 12756, "Kilometer", "Weltraum", "nasa-planets"),
  f("fact-0002", "Wie viele Kilometer beträgt der Durchmesser des Mars am Äquator ungefähr?", 6792, "Kilometer", "Weltraum", "nasa-planets"),
  f("fact-0003", "Wie viele Kilometer beträgt der Durchmesser des Jupiter am Äquator ungefähr?", 142984, "Kilometer", "Weltraum", "nasa-planets"),
  f("fact-0004", "Wie viele Kilometer beträgt der Durchmesser des Saturn am Äquator ungefähr?", 120536, "Kilometer", "Weltraum", "nasa-planets"),
  f("fact-0005", "Wie viele Kilometer beträgt der Durchmesser des Uranus am Äquator ungefähr?", 51118, "Kilometer", "Weltraum", "nasa-planets"),
  f("fact-0006", "Wie viele Kilometer beträgt der Durchmesser des Neptun am Äquator ungefähr?", 49528, "Kilometer", "Weltraum", "nasa-planets"),
  f("fact-0007", "Wie viele Erdtage dauert ein Umlauf des Merkur um die Sonne ungefähr?", 88, "Erdtage", "Weltraum", "nasa-planets"),
  f("fact-0008", "Wie viele Erdtage dauert ein Umlauf der Venus um die Sonne ungefähr?", 224.7, "Erdtage", "Weltraum", "nasa-planets"),
  f("fact-0009", "Wie viele Erdtage dauert ein Umlauf des Mars um die Sonne ungefähr?", 687, "Erdtage", "Weltraum", "nasa-planets"),
  f("fact-0010", "Wie viele Erdstunden dauert ein Sonnentag auf dem Jupiter ungefähr?", 9.9, "Erdstunden", "Weltraum", "nasa-planets", "Sonnentag, nicht die Umlaufzeit um die Sonne."),
  f("fact-0011", "Wie viele Erdstunden dauert ein Sonnentag auf dem Saturn ungefähr?", 10.7, "Erdstunden", "Weltraum", "nasa-planets", "Sonnentag; gerundeter Tabellenwert."),
  f("fact-0012", "Wie viele Kilometer ist der Mond im Mittel vom Erdmittelpunkt entfernt?", 384400, "Kilometer", "Weltraum", "nasa-moon", "Gemeint ist die große Halbachse der Mondbahn, nicht der Abstand zwischen den Oberflächen."),

  // Film: Millionen US-Dollar erleichtern die Eingabe; keine Inflationsbereinigung.
  f("fact-0013", "Wie viele Millionen US-Dollar spielte „Avatar“ (2009) weltweit im Kino ein, Stand Dezember 2026?", 2923.710708, "Millionen US-Dollar", "Film", "box-office"),
  f("fact-0014", "Wie viele Millionen US-Dollar spielte „Titanic“ (1997) weltweit im Kino ein, Stand Dezember 2026?", 2264.812968, "Millionen US-Dollar", "Film", "box-office"),
  f("fact-0015", "Wie viele Millionen US-Dollar spielte „Jurassic World“ (2015) weltweit im Kino ein, Stand Dezember 2026?", 1671.537444, "Millionen US-Dollar", "Film", "box-office"),
  f("fact-0016", "Wie viele Millionen US-Dollar spielte „Top Gun: Maverick“ (2022) weltweit im Kino ein, Stand Dezember 2026?", 1503.260455, "Millionen US-Dollar", "Film", "box-office"),
  f("fact-0017", "Wie viele Millionen US-Dollar spielte „Barbie“ (2023) weltweit im Kino ein, Stand Dezember 2026?", 1447.138421, "Millionen US-Dollar", "Film", "box-office"),
  f("fact-0018", "Wie viele Millionen US-Dollar spielte „Die Eiskönigin 2“ (2019) weltweit im Kino ein, Stand Dezember 2026?", 1453.683476, "Millionen US-Dollar", "Film", "box-office"),
  f("fact-0019", "Wie viele Millionen US-Dollar spielte „Der Super Mario Bros. Film“ (2023) weltweit im Kino ein, Stand Dezember 2026?", 1360.783214, "Millionen US-Dollar", "Film", "box-office"),
  f("fact-0020", "Wie viele Millionen US-Dollar spielte „Harry Potter und der Stein der Weisen“ (2001) weltweit im Kino ein, Stand Dezember 2026?", 1034.75922, "Millionen US-Dollar", "Film", "box-office"),

  // Bauwerke: Bezugspunkt und Antennen sind jeweils ausdrücklich angegeben.
  f("fact-0021", "Wie viele Meter hoch ist der Eiffelturm einschließlich Antennen seit der Erweiterung von 2022?", 330, "Meter", "Bauwerke", "eiffel"),
  f("fact-0022", "Wie viele Nieten wurden ungefähr für den Eiffelturm verwendet?", 2500000, "Nieten", "Bauwerke", "eiffel"),
  f("fact-0023", "Aus wie vielen Eisenteilen besteht der Eiffelturm laut seiner offiziellen Statistik?", 18038, "Eisenteile", "Bauwerke", "eiffel"),
  f("fact-0024", "Wie viele Meter hoch ist die Freiheitsstatue vom Boden bis zur Fackelspitze, einschließlich Sockel?", 92.99, "Meter", "Bauwerke", "liberty", "Auf Zentimeter gerundet; die Statue allein ist nur etwa 46 Meter hoch."),
  f("fact-0025", "Wie viele Stufen führen bei der Freiheitsstatue von der Sockeloberkante bis zur Kronenplattform?", 162, "Stufen", "Bauwerke", "liberty-crown", "Start ist Ebene 6P oben auf dem Sockel, nicht der Boden."),
  f("fact-0026", "Wie viele Meter hoch ist das Empire State Building einschließlich Antenne ungefähr?", 443, "Meter", "Bauwerke", "empire", "Gerundete Betreiberangabe einschließlich Antenne."),
  f("fact-0027", "Wie viele Meter hoch ist der Burj Khalifa?", 828, "Meter", "Bauwerke", "burj"),
  f("fact-0028", "Wie viele Meter lang ist die Golden Gate Bridge einschließlich ihrer Zufahrtsbrücken?", 2737, "Meter", "Bauwerke", "golden-gate"),
  f("fact-0029", "Wie viele Meter beträgt die Hauptspannweite der Golden Gate Bridge zwischen den beiden Türmen?", 1280, "Meter", "Bauwerke", "golden-gate"),
  f("fact-0030", "Wie viele Meter hoch ist der Südturm des Kölner Doms?", 157.22, "Meter", "Bauwerke", "cologne"),
  f("fact-0031", "Wie viele Stufen führen zur Aussichtsplattform im Südturm des Kölner Doms?", 533, "Stufen", "Bauwerke", "cologne"),
  f("fact-0032", "Wie viele Kilometer lang ist der Panamakanal ungefähr, laut der Kanalbehörde?", 80, "Kilometer", "Bauwerke", "panama", "Die Kanalbehörde nennt rund 80 Kilometer; andere Abgrenzungen ergeben rund 82 Kilometer."),

  // Geografie: Zeitabhängige Flächen beziehen sich auf das genannte Jahr.
  f("fact-0033", "Wie viele Meter hoch ist der Mount Everest nach der gemeinsamen Vermessung von Nepal und China aus dem Jahr 2020?", 8848.86, "Meter", "Geografie", "everest"),
  f("fact-0034", "Wie viele Meter hoch ist die Zugspitze über dem Meeresspiegel?", 2962, "Meter", "Geografie", "zugspitze"),
  f("fact-0035", "Wie viele Kilometer lang ist der Rhein nach Angabe der Internationalen Kommission zum Schutz des Rheins?", 1233, "Kilometer", "Geografie", "rhine"),
  f("fact-0036", "Wie viele Kilometer lang ist der Nil nach der gebräuchlichen Längenangabe ungefähr?", 6650, "Kilometer", "Geografie", "nile", "Flusslängen hängen von Quellwahl und Messmethode ab. Hier gilt die gerundete Quellenangabe."),
  f("fact-0037", "Wie viele Meter tief ist der Baikalsee an seiner tiefsten Stelle?", 1642, "Meter", "Geografie", "baikal"),
  f("fact-0038", "Wie viele Quadratkilometer Wasserfläche hat der Bodensee insgesamt, mit Obersee und Untersee?", 536, "Quadratkilometer", "Geografie", "bodensee", "Gerundete Fläche bei mittlerem Wasserstand."),
  f("fact-0039", "Wie viele Meter tief ist der Bodensee an seiner tiefsten Stelle im Obersee?", 254, "Meter", "Geografie", "bodensee"),
  f("fact-0040", "Wie viele Quadratkilometer umfasste Deutschland Ende 2025 laut Statistischem Bundesamt?", 357683, "Quadratkilometer", "Geografie", "germany"),
  f("fact-0041", "Wie viele Quadratkilometer beträgt die offizielle Gesamtfläche Indiens laut seiner Botschaft?", 3287263, "Quadratkilometer", "Geografie", "india", "Offizielle indische Gebietsdefinition; Angaben anderer Staaten können abweichen."),
  f("fact-0042", "Wie viele Quadratkilometer beträgt Australiens Fläche laut Geoscience Australia, Stand Dezember 2026?", 7688287, "Quadratkilometer", "Geografie", "australia", "Festland und Inseln nach der Flächenberechnung der verlinkten Quelle."),
  f("fact-0043", "Wie viele Quadratkilometer betrug Brasiliens Fläche nach der IBGE-Berechnung für 2024 ungefähr?", 8509380, "Quadratkilometer", "Geografie", "brazil", "8.509.379,576 Quadratkilometer, auf ganze Quadratkilometer gerundet."),
  f("fact-0044", "Wie viele Quadratkilometer Fläche nennt die NASA 2022 ungefähr für das Kaspische Meer?", 371000, "Quadratkilometer", "Geografie", "caspian", "Historische gerundete Quellenangabe von 2022; die Wasserfläche verändert sich."),

  // Tiere: Näherungen und obere Bereichsgrenzen stehen ausdrücklich in der Frage.
  f("fact-0045", "Wie viele Halswirbel hat eine Giraffe normalerweise?", 7, "Halswirbel", "Tiere", "giraffe"),
  f("fact-0046", "Wie viele Zentimeter lang ist eine Giraffenzunge ungefähr, laut San Diego Zoo?", 46, "Zentimeter", "Tiere", "giraffe"),
  f("fact-0047", "Wie viele Kilometer pro Stunde kann eine Giraffe auf kurzen Strecken ungefähr laufen, laut San Diego Zoo?", 56, "Kilometer pro Stunde", "Tiere", "giraffe"),
  f("fact-0048", "Bis zu wie viele Monate dauert die Tragzeit eines Elefanten ungefähr?", 22, "Monate", "Tiere", "elephant", "Die Quelle gibt einen Bereich von 20 bis 22 Monaten an; gefragt ist dessen oberes Ende."),
  f("fact-0049", "Bis zu wie viele Kilogramm Pflanzen frisst ein Elefant am Tag ungefähr, laut San Diego Zoo?", 150, "Kilogramm", "Tiere", "elephant", "Die Quelle nennt etwa 75 bis 150 Kilogramm täglich; gefragt ist die obere Angabe."),
  f("fact-0050", "Bis zu wie viele Zentimeter dick kann Elefantenhaut an manchen Körperstellen sein?", 2.54, "Zentimeter", "Tiere", "elephant", "Ein Zoll entspricht 2,54 Zentimetern."),
  f("fact-0051", "Wie viele Kilometer pro Stunde kann ein Strauß beim Sprint ungefähr erreichen?", 70, "Kilometer pro Stunde", "Tiere", "ostrich"),
  f("fact-0052", "Wie viele Gramm wiegt ein Straußenei ungefähr, laut San Diego Zoo?", 1500, "Gramm", "Tiere", "ostrich"),
  f("fact-0053", "Wie viele Meter lang ist der Darm eines Straußes ungefähr?", 14, "Meter", "Tiere", "ostrich"),
  f("fact-0054", "Wie viele Kilometer pro Stunde kann ein Gepard beim Sprint ungefähr erreichen, laut San Diego Zoo?", 112, "Kilometer pro Stunde", "Tiere", "cheetah"),
  f("fact-0055", "Bis zu wie viele Meter legt ein sprintender Gepard mit einem einzigen Laufschritt ungefähr zurück, laut San Diego Zoo?", 6.7, "Meter", "Tiere", "cheetah", "Die Quelle nennt eine Schrittlänge von etwa 6 bis 6,7 Metern."),
  f("fact-0056", "Bis zu wie viele Junge kann eine Gepardin in einem Wurf bekommen, laut San Diego Zoo?", 8, "Junge", "Tiere", "cheetah", "Meist drei bis fünf; die Quelle nennt acht als obere Angabe."),

  // Sport und Spiele: Eindeutig bezeichnete Standardvarianten.
  f("fact-0057", "Wie viele Meter lang ist die offizielle Marathondistanz?", 42195, "Meter", "Sport und Spiele", "marathon"),
  f("fact-0058", "Wie viele Meter lang ist ein Tennisplatz von Grundlinie zu Grundlinie?", 23.77, "Meter", "Sport und Spiele", "tennis"),
  f("fact-0059", "Wie viele Meter breit ist ein Tennisplatz beim Doppel?", 10.97, "Meter", "Sport und Spiele", "tennis"),
  f("fact-0060", "Wie viele Meter hoch ist ein Tennisnetz genau in der Mitte nach den ITF-Regeln?", 0.914, "Meter", "Sport und Spiele", "tennis"),
  f("fact-0061", "Wie viele Meter lang ist ein Basketball-Spielfeld nach FIBA-Regeln?", 28, "Meter", "Sport und Spiele", "basketball"),
  f("fact-0062", "Wie viele Meter breit ist ein Basketball-Spielfeld nach FIBA-Regeln?", 15, "Meter", "Sport und Spiele", "basketball"),
  f("fact-0063", "Wie viele Meter beträgt der lichte Abstand zwischen den Pfosten eines regulären Großfeld-Fußballtors?", 7.32, "Meter", "Sport und Spiele", "football"),
  f("fact-0064", "Wie viele Meter beträgt der Abstand vom Boden zur Unterkante der Querlatte eines regulären Großfeld-Fußballtors?", 2.44, "Meter", "Sport und Spiele", "football"),
  f("fact-0065", "Wie viele Spielsteine enthält ein klassisches englischsprachiges Scrabble insgesamt, einschließlich Blankosteinen?", 100, "Spielsteine", "Sport und Spiele", "scrabble", "Gemeint ist die englischsprachige Ausgabe. Die deutsche Ausgabe hat eine andere Verteilung und Anzahl."),
  f("fact-0066", "Aus wie vielen Holzklötzen besteht ein klassisches Jenga-Spiel?", 54, "Holzklötze", "Sport und Spiele", "jenga"),
  f("fact-0067", "Wie viele einzelne Spielfelder hat ein reguläres Schachbrett?", 64, "Spielfelder", "Sport und Spiele", "chess", "Die 64 Einzelfelder sind gemeint, nicht alle zusammengesetzten Quadrate."),
  f("fact-0068", "Wie viele Schnittpunkte hat ein normales Go-Brett mit 19 Linien in jeder Richtung?", 361, "Schnittpunkte", "Sport und Spiele", "go", "19 mal 19 Schnittpunkte, nicht die Quadrate zwischen den Linien."),

  // Kultur und Wissenschaft.
  f("fact-0069", "Wie viele Tasten hat ein übliches modernes Klavier in voller Größe?", 88, "Tasten", "Kultur und Wissenschaft", "piano", "Standardklaviatur; Sondermodelle können abweichen."),
  f("fact-0070", "Wie viele Saiten hat eine gewöhnliche Violine?", 4, "Saiten", "Kultur und Wissenschaft", "violin"),
  f("fact-0071", "Wie viele einzelne Saiten hat eine gewöhnliche Mandoline mit vier Saitenpaaren insgesamt?", 8, "Saiten", "Kultur und Wissenschaft", "mandolin"),
  f("fact-0072", "Wie viele Oscars gewann „Titanic“ bei der Verleihung 1998?", 11, "Oscars", "Kultur und Wissenschaft", "titanic-oscars"),
  f("fact-0073", "Wie viele Oscars gewann „Der Herr der Ringe: Die Rückkehr des Königs“ bei der Verleihung 2004?", 11, "Oscars", "Kultur und Wissenschaft", "lotr-oscars"),
  f("fact-0074", "Wie viele Zentimeter hoch ist die standardisierte Oscar-Statuette einschließlich Sockel ungefähr?", 34.29, "Zentimeter", "Kultur und Wissenschaft", "oscar-statue", "13,5 Zoll mal 2,54 Zentimeter pro Zoll ergeben 34,29 Zentimeter."),
  f("fact-0075", "Wie viele Knochen werden beim Skelett eines erwachsenen Menschen üblicherweise gezählt?", 206, "Knochen", "Kultur und Wissenschaft", "bones", "Standardzählung; individuelle anatomische Varianten sind möglich."),
  f("fact-0076", "Wie viele Figuren einschließlich Bauern hat eine Person zu Beginn einer normalen Schachpartie?", 16, "Figuren", "Kultur und Wissenschaft", "chess", "Acht Bauern, zwei Türme, zwei Springer, zwei Läufer, eine Dame und ein König."),
  f("fact-0077", "Wie viele Minuten braucht die Internationale Raumstation ungefähr für einen Erdumlauf?", 90, "Minuten", "Kultur und Wissenschaft", "iss", "Gerundete Angabe; die genaue Umlaufzeit hängt von der Bahnhöhe ab."),
  f("fact-0078", "Wie viele Menschen betraten im Rahmen des Apollo-Programms von 1969 bis 1972 den Mond?", 12, "Menschen", "Kultur und Wissenschaft", "apollo"),
  f("fact-0079", "Wie viele chemische Elemente sind im Periodensystem offiziell benannt, Stand Dezember 2026?", 118, "Elemente", "Kultur und Wissenschaft", "elements"),
  f("fact-0080", "Wie viele Meter beträgt die Spannweite der Solarpaneele der Internationalen Raumstation ungefähr, laut NASA?", 109, "Meter", "Kultur und Wissenschaft", "iss"),
];
