# Circa Impostor

Eine einfache Web-App für ein privates Schätz- und Diskussionsspiel mit mindestens drei Personen. Alle spielen gemeinsam an einem Handy und reichen es für die geheimen Eingaben herum.

Das Projekt soll schnell und unkompliziert entstehen: eine klare Oberfläche, wenige Schritte und keine Anmeldung. Die App wird als statische Website über GitHub Pages bereitgestellt.

## Projektstand

Die spielbare Version enthält **200 unterschiedliche Einzelfragen: 120 persönliche Fragen und 80 Wissensfragen**. Zwei passende Fragen werden pro Runde neu kombiniert; es gibt keine festen normalen Fragen oder Impostorfragen. Beide Fragen werden für die laufende Sitzung gesperrt. Der vollständige Ausgangspool ermöglicht 100 Runden ohne Wiederholung. Dauerhafte Speicherung ist weiterhin ein Folgeschritt.

Alle Wissensfragen haben eine hinterlegte Antwort, eine Einheit und eine recherchierte Quelle mit Prüfdatum. Richtige Antworten und Quellen erscheinen erst nach der Impostor-Auflösung. Persönliche Fragen haben ausdrücklich keine richtige Lösung.

Die Veröffentlichung darf wie gemeinsam vereinbart öffentlich über GitHub Pages erfolgen. Ein Zugangsschutz ist für diesen privaten Einsatz nicht erforderlich. Fragen und App-Code sind öffentlich einsehbar. Spielernamen und Antworten werden von der App nicht an einen Server übertragen; es gibt keine Analyse- oder anderen automatisch eingebundenen externen Dienste. GitHub protokolliert beim Abruf unter anderem die IP-Adresse für Sicherheitszwecke. Die [Datenschutzhinweise](privacy.html) erläutern diese technische Verarbeitung.

## Lokal starten

Im Projektordner in PowerShell ausführen (Python ist auf dem Entwicklungsrechner bereits installiert):

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Danach im Browser **http://127.0.0.1:8000/** öffnen. Das Terminal während des Spielens geöffnet lassen; `Strg+C` beendet den Server. Wenn Port 8000 bereits belegt ist, stattdessen beispielsweise 8001 im Befehl und in der Adresse verwenden. Die HTML-Datei nicht per Doppelklick öffnen, da die App JavaScript-Module verwendet.

Zum Testen auf einem echten Handy im selben privaten WLAN kann der Server bewusst auch im lokalen Netzwerk erreichbar gemacht werden:

```powershell
python -m http.server 8000 --bind 0.0.0.0
```

Dann auf dem Handy `http://<lokale-IP-des-PCs>:8000/` öffnen. Die IPv4-Adresse des PCs lässt sich mit `ipconfig` nachsehen. Die Windows-Firewall muss den Zugriff im privaten Netzwerk erlauben. Für den normalen Test am PC genügt der erste, auf den eigenen Rechner begrenzte Befehl.

## Prüfen

Die Logiktests verwenden nur den eingebauten Test-Runner von Node.js. Falls Node.js installiert ist (Version 22 oder neuer), im Projektordner ausführen:

```powershell
node --test
```

Eine Paketinstallation ist nicht erforderlich. Node.js wird weder zum Spielen noch zum Starten des Python-Servers benötigt.

Nach redaktionellen Änderungen den lesbaren Katalog mit `node scripts/question-catalog.mjs` neu erzeugen. Bei einer bewussten Erweiterung über 200 Fragen die erwarteten Bestandszahlen im Datentest anpassen.

Die Tests decken Namen, Zahlenvalidierung, Rollenverteilung für drei und acht Personen, Zustandswechsel, Mehrfachabsenden, Abbrechen, Pool-Erschöpfung und Reset ab. Dazu kommen die exakte Anzahl und Eindeutigkeit aller 200 Fragen, Quellenzuordnung und Einheiten der 80 Wissensantworten, wechselnde Partner und Rollen sowie der Vergleich der Paarbildung mit einer vollständigen Suche auf kleinen Pools. Zehn simulierte Sitzungen mit unterschiedlichen Zufallsfolgen prüfen jeweils 100 Runden ohne Wiederholungen.

Das redaktionelle Prüfprotokoll der Fakten liegt in `tests/reviewed-facts.mjs`; die zugehörigen Quellen stehen in `js/sources.js`. Der automatisierte Vergleich schützt vor Übertragungs- und Einheitenfehlern. Er ersetzt keine erneute Quellenrecherche bei neuen oder geänderten Fakten. Ein lesbarer Fragenkatalog mit Lösungen und Quellen steht in [docs/questions.md](docs/questions.md) – enthält natürlich Spoiler.

Die ursprüngliche Version wurde in Microsoft Edge mit einer kompletten Dreipersonenrunde geprüft, einschließlich leerer Antwort, Null, Dezimalkomma, Übergabe, Diskussion und Auflösung. Der Nutzer hat anschließend bestätigt, dass die App funktioniert. Ein Test auf der veröffentlichten GitHub-Pages-Adresse steht noch aus.

## Auf GitHub Pages veröffentlichen

1. Auf GitHub ein **öffentliches, leeres Repository** anlegen. Keinen zusätzlichen README-, Lizenz- oder Gitignore-Inhalt erzeugen, da das lokale Repository bereits Dateien enthält. Ein Name wie `schaetzrunde-privat` eignet sich für die Adresse; den öffentlichen App-Namen vorab eigenständig wählen (siehe Einschätzung unten).
2. Im lokalen Projektordner die Repository-Adresse einsetzen und hochladen:

   ```powershell
   git remote add origin https://github.com/DEIN-BENUTZERNAME/DEIN-REPOSITORY.git
   git push -u origin main
   ```

   Falls `origin` bereits existiert, zunächst `git remote -v` prüfen. Bei einer Anmeldung die normale GitHub-Anmeldung des Git Credential Managers verwenden; keine Passwörter oder Zugriffstoken in Dateien oder Repository-URLs schreiben.
3. Im GitHub-Repository unter **Settings → Pages → Build and deployment** die Quelle **Deploy from a branch** auswählen.
4. Den Branch **main** und den Ordner **/ (root)** auswählen und speichern. Nicht `/docs` auswählen: Dort liegt nur der Fragenkatalog, nicht die App.
5. Unter **Actions** den Pages-Deployment-Status abwarten; GitHub nennt bis zu zehn Minuten. Anschließend die unter **Settings → Pages** angezeigte Adresse öffnen: `https://DEIN-BENUTZERNAME.github.io/DEIN-REPOSITORY/`.
6. **Enforce HTTPS** aktivieren, sofern es noch nicht aktiv ist. Eine Runde einschließlich Auflösung testen und den Datenschutzlink öffnen.

Spätere Änderungen veröffentlichen:

```powershell
git add .
git commit -m "Describe the change"
git push
```

Vor jedem Commit mit `git diff --cached` prüfen, welche Inhalte veröffentlicht werden. `.gitignore` hilft bei lokalen Konfigurationsdateien und typischen Geheimnisdateien, ersetzt aber keine Prüfung. Ein bereits veröffentlichter Inhalt lässt sich durch bloßes Löschen einer Datei nicht aus vorhandenen Kopien und der Git-Historie zurückholen.

Es ist kein eigener Build und kein eigener Workflow nötig. `.nojekyll` kennzeichnet die Dateien als direkt veröffentlichbare statische Website. Sämtliche App-Pfade sind relativ, damit die Seite auch unter `https://<konto>.github.io/<repository>/` funktioniert. Das lokale Git-Repository verwendet den Branch `main`; Hochladen und Veröffentlichung auf GitHub erfolgen getrennt und wurden noch nicht durchgeführt.

Für dieses Repository wird lokal eine neutrale Autorenkennung (`Circa Impostor <circa-impostor@example.invalid>`) verwendet, damit die private E-Mail-Adresse aus der globalen Git-Konfiguration nicht in Commit-Metadaten landet. Die globale Konfiguration bleibt unverändert. Wer die Commits seinem GitHub-Profil zuordnen möchte, kann später die **tatsächlich von GitHub bereitgestellte** Noreply-Adresse aus den Kontoeinstellungen unter Emails mit `git config --local user.email "DEINE-GITHUB-NOREPLY-ADRESSE"` einstellen und den gewünschten öffentlichen Autorennamen setzen. Neue Einstellungen ändern bestehende Commits nicht.

Anleitungen: [GitHub Pages einrichten](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site), [Publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), [Commit-E-Mail](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address).

## Prüfung vor der Veröffentlichung · 27.12.2026

Alle 17 zu Beginn vorhandenen Projektdateien wurden auf vertrauliche Inhalte und das Verhalten der App geprüft. Es wurden keine API-Schlüssel, Zugangstoken, Passwörter, privaten Schlüssel, echten Spielerlisten, privaten E-Mail-Adressen oder lokalen Benutzerpfade in den Projektdateien gefunden. Die genannten Quellenadressen sind öffentliche Links. Das ist eine Sicht- und Mustersuche am aktuellen Stand, keine Garantie gegen sämtliche künftigen Fehler oder Sicherheitslücken.

Technisch ist dauerhaftes Hosting für diese kleine statische App vertretbar: Es gibt keinen eigenen Server mit Datenbank, keine Anmeldung, keine Paketabhängigkeiten und keine automatischen Anfragen an externe Quellen. Nutzereingaben werden als Text in die Oberfläche eingefügt. Andere Besucher erhalten ihre eigene Spielsitzung. Fragen, Antworten des Fragenkatalogs, Tests und Dokumentation sind bei einem öffentlichen Repository einsehbar und kopierbar. Der öffentliche GitHub-Kontoname bleibt ebenfalls erkennbar.

### Datenschutz und rechtliche Grenzen

- **Hostingdaten:** Auch ohne eigene Cookies oder Analyse verarbeitet GitHub Verbindungsdaten. Die technischen Datenschutzhinweise sind vorhanden, aber keine pauschale Zusicherung vollständiger rechtlicher Konformität. Siehe [GitHub Pages: Datenerhebung](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection) und [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
- **Name:** Die Bezeichnung „Circa Impostor“ wird bereits für ein Spiel in der App Splash verwendet ([App-Store-Eintrag](https://apps.apple.com/us/app/splash-impostor-game/id6744290388)). Vor einer öffentlichen Veröffentlichung empfiehlt sich deshalb ein eigenständiger App-Name. Es wurde keine vollständige Marken- oder Titelschutzrecherche durchgeführt; eine Markenverletzung wird damit weder festgestellt noch ausgeschlossen. Ein anderer Repository-Name allein ändert den sichtbaren App-Namen nicht. Orientierung: [DPMA zur Markenrecherche](https://www.dpma.de/recherchieren/schutzrechte-recherchieren/marken-recherchieren).
- **Inhalte:** Enthalten sind selbst formulierte Fragen, einzelne recherchierte Zahlen und Quellenverweise; keine übernommenen Filmplakate, Herstellerlogos, Musik, Fotos oder vollständigen Artikel. Daraus folgt keine pauschale Rechtefreigabe. Datenbankschutz und die Bedingungen einzelner Quellen können bei umfangreicher oder systematischer Übernahme relevant sein; eine Quellenangabe ersetzt keine Erlaubnis. Vor einem systematischen Import weiterer fremder Fragenkataloge oder Datenbestände deren Rechte prüfen. Siehe [§ 4 UrhG](https://www.gesetze-im-internet.de/urhg/__4.html) und [§ 87b UrhG](https://www.gesetze-im-internet.de/urhg/__87b.html).
- **Anbieterangaben:** Für einen tatsächlich ausschließlich persönlichen/familiären Einsatz können Ausnahmen bestehen. Eine öffentlich bereitgestellte Spiele-App ist aber nicht allein wegen ihrer Kostenfreiheit automatisch von einer Anbieterkennzeichnung befreit. Maßgeblich sind Auftritt und Nutzung. Für Deutschland siehe [§ 5 DDG](https://www.gesetze-im-internet.de/ddg/__5.html) und die [Hinweise des BayernPortals zu § 18 MStV](https://www.bayernportal.de/dokumente/leistung/393646761429). Eine Prüfung für den konkreten Betreiber und gegebenenfalls nötige Anbieterangaben sind noch offen; persönliche Anschrift oder Kontaktdaten wurden nicht erfunden oder automatisch veröffentlicht.

**Einschätzung:** Die technische Angriffsfläche und das Risiko einer Veröffentlichung vorhandener privater Daten sind gering. Vor Veröffentlichung einen eigenen App-Namen wählen und die Anbieter-/Datenschutzhinweise passend zum tatsächlichen Einsatz einordnen. Danach besteht für die beschriebene private Nutzung kein erkennbarer technischer Grund, die Website nach jeder Runde wieder abzuschalten. Eine nur kurzzeitige Veröffentlichung löst Namens-, Inhalts- oder Informationspflichten nicht. Dauerhaft gelegentlich prüfen, ob die App funktioniert und datierte Wissensfragen noch wie beabsichtigt formuliert sind. Ohne kommerzielle Nutzung liegt die App grundsätzlich im vorgesehenen Rahmen eines statischen Projekts; es gelten die [GitHub-Pages-Grenzen](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Spielidee und Ablauf

1. Die Gruppe gibt die Namen von mindestens drei Spielern ein.
2. Die App kombiniert zufällig zwei unverbrauchte Fragen ähnlicher Größenordnung und bestimmt zufällig genau einen Impostor.
3. Ein neutraler Übergabebildschirm zeigt, welche Person das Handy als Nächstes bekommt.
4. Diese Person öffnet ihre geheime Frage und gibt eine Zahl als Antwort ein. Alle außer dem Impostor erhalten dieselbe normale Frage. Der Impostor erhält eine andere Frage, ohne über seine Rolle informiert zu werden.
5. Nach dem Absenden verschwinden Frage und Eingabe. Der nächste Übergabebildschirm erscheint. Frühere Eingaben sind während dieser Phase nicht einsehbar.
6. Sobald alle geantwortet haben, zeigt die App die normale Frage und sämtliche Antworten mit Spielernamen. Die Rolle des Impostors und seine Frage bleiben zunächst verborgen.
7. Die Gruppe diskutiert außerhalb der App, wer der Impostor sein könnte.
8. Ein eigener Button löst die Runde auf: Die App zeigt den Impostor und seine Frage. Bei Wissensfragen folgen die richtigen Antworten beider Fragen mit Quellenlinks und Erläuterungen.
9. Die nächste Runde startet mit derselben Gruppe und einem neuen Fragenpaar. Alternativ kann die Gruppe zur Spielerkonfiguration zurückkehren.

Fragen und Antworten sind nur durch den Bedienablauf vor den Mitspielern verborgen. Technisch versierte Personen können lokale App-Daten im Browser einsehen; ein Schutz vor absichtlicher Manipulation ist für diesen privaten Einsatz nicht vorgesehen.

## Ziele und Umfang

- Mobile Bedienung mit großen Schaltflächen, gut lesbarer Schrift und klaren Beschriftungen.
- 200 unterschiedliche Fragen mit persönlichen Schätzungen und recherchiertem Wissen.
- Ein separat gepflegter Fragenpool mit dynamischer Paarbildung, der weiter wachsen kann.
- Eine Struktur, die später eine dauerhafte Historie verwendeter Fragen unterstützt.
- Keine Accounts, kein Backend, keine Datenbank und keine externen APIs.
- Für Version 1 keine Punktewertung, integrierte Abstimmung, Online-Mehrspielerfunktion oder Kategorienfilter.

## Technischer Ansatz

Die App verwendet HTML, CSS und JavaScript ohne Framework und ohne Build-Schritt. Alle benötigten Dateien werden mit dem Projekt ausgeliefert. GitHub Pages übernimmt das Hosting.

Dateistruktur:

```text
index.html          Einstieg und Oberfläche
privacy.html        Technische Datenschutzhinweise
.gitignore          Ausschluss lokaler und typischer Geheimnisdateien
.gitattributes      Einheitliche Text-Zeilenenden
.nojekyll           Statische Veröffentlichung ohne Jekyll-Verarbeitung
styles.css          Mobile Gestaltung
js/app.js           Spielzustand und Bedienablauf
js/game.js          Spielregeln und Eingabevalidierung ohne Oberfläche
js/questions.js     Zusammenstellung aller Einzelfragen
js/personal-questions.js  120 persönliche Fragen mit redaktioneller Größenordnung
js/fact-questions.js      80 Wissensfragen mit Lösung und Quellen-ID
js/sources.js             Quellen, Prüfdatum und Hinweise
js/question-pool.js  Auswahl und Verwaltung verwendeter Fragen-IDs
tests/game.test.mjs  Automatisierte Logiktests
tests/question-pool.test.mjs  Daten- und Paarbildungstests
tests/reviewed-facts.mjs      Redaktionelles Faktenprotokoll
docs/questions.md    Lesbarer Katalog aller Fragen, Lösungen und Quellen
package.json        Modulformat und optionaler Testbefehl; keine Abhängigkeiten
favicon.svg         Lokales App-Symbol
README.md           Projektbeschreibung und Entwicklungsplan
```

JavaScript-Module trennen Fragen, Auswahl und Oberfläche. Relative Dateipfade sorgen dafür, dass die App auch unter dem Unterpfad eines GitHub-Pages-Projekts funktioniert. Für lokale Tests wird der oben beschriebene statische HTTP-Server verwendet, da Module beim direkten Öffnen einer HTML-Datei über `file://` eingeschränkt sind.

## Fragenmodell und Erweiterbarkeit

Ein Eintrag bildet eine einzelne Frage ab. `js/questions.js` führt die beiden getrennten Inhaltsdateien zusammen. Beispielschema einer persönlichen Frage:

```js
export const questions = [
  {
    id: "personal-0001",
    kind: "personal",
    text: "Wie viele Minuten brauchst du morgens, bis du das Haus verlässt?",
    referenceValue: 30,
    unit: "Minuten",
    category: "Alltag",
  },
];
```

- Jede ID ist eindeutig und dauerhaft stabil. Bestehende IDs werden bei Sortierung oder Erweiterung nicht geändert und nach dem Entfernen eines Eintrags nicht neu vergeben.
- Die Auswahl erfolgt über IDs, niemals über die Position im Array oder den Fragetext.
- Neue persönliche Fragen werden über den Helfer `p(id, text, referenceValue, unit, category)` in `personal-questions.js` ergänzt. Der Referenzwert ist eine redaktionelle Einschätzung typischer Antworten und wird niemals als richtige Lösung angezeigt. Individuelle Antworten können deutlich abweichen.
- Wissensfragen werden über `f(id, text, value, unit, category, sourceId, note)` in `fact-questions.js` ergänzt. Sie besitzen zusätzlich `answer: { value, sourceId, note }`; `referenceValue` entspricht dort der belegten Antwort.
- Bei neuen Fakten zuerst die Quelle prüfen, dann eine Quellen-ID in `sources.js` anlegen und die geprüfte Antwort samt Einheit in `tests/reviewed-facts.mjs` dokumentieren. Zeitabhängige Werte brauchen einen eindeutigen Datenstand in der Frage.
- Filmumsätze sind weltweite nominale Kinoeinnahmen einschließlich Wiederaufführungen zum dokumentierten Abrufdatum. Die Fragen verlangen **Millionen US-Dollar**, nicht einzelne Dollar. Die Anzeige rundet auf zwei Nachkommastellen; der Datenwert bleibt genauer gespeichert.
- Jede Frage muss eine numerische Antwort in der angegebenen Einheit ermöglichen. Näherungen, Höchstwerte, Varianten und Messbezug ausdrücklich nennen. Gleiche Entitäten dürfen unterschiedliche Eigenschaften abfragen; bloße Umformulierungen derselben Frage vermeiden.
- Eine wesentliche inhaltliche Änderung einer Frage erhält nach Veröffentlichung eine neue ID. Kleine Rechtschreibkorrekturen behalten die bisherige ID.
- Jede Runde sperrt beide Einzelfragen unabhängig von der jeweiligen Rolle. Eine spätere andere Kombination macht eine benutzte Frage nicht wieder verfügbar.

## Dynamische Paarbildung

- Es werden ausschließlich zwei persönliche Fragen oder zwei Wissensfragen kombiniert. So verrät bereits die Art der Fragestellung keine Rolle.
- Verglichen werden die Zahlen in den ausdrücklich abgefragten Einheiten. Das Verhältnis von größerem zu kleinerem `referenceValue` darf höchstens **4** sein (`MAX_SCALE_RATIO` in `question-pool.js`). Beide Fragen dürfen unterschiedliche Themen und Einheiten haben, solange die Zahlen ähnlich groß sind.
- Die Auswahl erfolgt zufällig unter den kompatiblen Paaren, die die maximal verbleibende Anzahl an Runden erhalten. Danach werden normale Frage und Impostorfrage ebenfalls zufällig zugewiesen. Damit werden Fragen nicht versehentlich als unpassende Reste gestrandet.
- Die Berechnung der maximalen Rundenzahl nutzt die nach Art und Referenzwert sortierte Liste. **Falls zusätzliche Kompatibilitätsregeln eingeführt werden, muss dieser Algorithmus neu geprüft werden**; seine Optimalität gilt für die aktuelle Art-/Faktor-Regel.
- Der aktuelle Pool hat 100 mögliche Runden und für jede Frage mindestens zwei nach der Art-/Faktor-Regel passende Partner. Ein einzelner Sitzungsverlauf verbraucht davon nur eine Kombination pro Frage.
- Neue Fragen können einzelne oder unpassende Reste erzeugen. Falls keine gültige Kombination mehr möglich ist, erklärt die App den Restbestand und bietet einen bestätigten Reset an. Sie wiederholt keine Frage automatisch und lockert auch nicht heimlich die Größenregel.

## Vorbereitung auf eine Historie ohne Wiederholungen

Die Auswahl ist in `question-pool.js` gekapselt. Sie erhält den Einzelfragenpool und die Menge bereits verwendeter Fragen-IDs und bildet ein neues Paar aus den unverbrauchten Einträgen. Der Spielablauf greift nicht direkt zufällig auf das Fragenarray zu.

**Aktuelle Version:** Verwendete Einzelfragen-IDs bleiben für die Dauer der geöffneten App im Arbeitsspeicher erhalten. Eine neue Runde und Änderungen an der Spielergruppe löschen diese Menge nicht. Beim Neuladen der Seite geht sie zunächst verloren. Beide Fragen gelten ab Beginn einer Runde als verwendet, da sie ab dann sichtbar werden können. Auch eine abgebrochene Runde gibt sie nicht wieder frei.

**Spätere Erweiterung:** Dieselbe Menge wird über eine kleine Speicherschicht in `localStorage` geladen und gespeichert, beispielsweise unter `circa-impostor.history.v1`. Ein versioniertes Datenformat enthält die verwendeten **Einzelfragen-IDs**, niemals Kombinations-IDs. Dafür muss der eigentliche Spielablauf nicht neu entwickelt werden. Die früheren `pair-0001`-IDs wurden beim Wechsel auf Einzelfragen ersetzt; eine persistente Historie existierte zu diesem Zeitpunkt noch nicht und muss daher nicht migriert werden.

Dabei gelten folgende Regeln:

- Neu hinzugefügte IDs sind automatisch verfügbar; die Historie enthält nur bereits verwendete IDs.
- IDs entfernter Fragen dürfen in der Historie verbleiben und stören die Auswahl nicht.
- Ist der Pool erschöpft, erscheint eine klare Meldung. Die App wiederholt Fragen erst nach einem bewussten Zurücksetzen durch die Gruppe.
- Die Oberfläche zeigt unverbrauchte Fragen und mögliche Runden und verlangt vor dem Zurücksetzen eine Bestätigung. Dieses Verhalten soll auch für die spätere dauerhafte Historie gelten.
- Ein fehlender, beschädigter oder nicht verfügbarer Browserspeicher darf die App nicht unbenutzbar machen. Ein Rückfall auf die laufende Sitzung muss sichtbar erklärt werden.
- Die Historie gilt für den jeweiligen Browser und die jeweilige Website-Adresse. Sie wird nicht zwischen Geräten synchronisiert; das Löschen von Browserdaten kann sie entfernen.
- Spielernamen und Antworten müssen für diese Funktion nicht dauerhaft gespeichert werden.

## Plan für Version 1 und Umsetzungsstand

Schritte 1 bis 5 sind umgesetzt. Bei Schritt 6 sind die Logiktests und der lokale Browsertest abgeschlossen; Smartphone-Test und Veröffentlichung stehen noch aus.

1. **Grundgerüst und Fragenpool anlegen**
   - Die oben beschriebene Dateistruktur erstellen.
   - Ursprünglich fünf einfache Fragenpaare; inzwischen erweitert auf 200 Einzelfragen mit stabilen IDs und dynamischen Kombinationen.
   - Die Auswahl aus unverbrauchten Fragen und den Zustand „keine passende Kombination“ umsetzen.
2. **Spieler konfigurieren**
   - Namen hinzufügen und entfernen können.
   - Leere und doppelte Namen nach Entfernen äußerer Leerzeichen und ohne Beachtung der Großschreibung ablehnen.
   - Eine Runde erst ab drei gültigen Namen starten lassen.
3. **Geheime Eingaben umsetzen**
   - Genau einen Impostor zufällig bestimmen und für die gesamte Runde beibehalten.
   - Übergabe, Frage und Eingabe als klar getrennte Ansichten gestalten.
   - Nur gültige, endliche Zahlen akzeptieren; Null sowie Dezimaleingaben mit Komma oder Punkt unterstützen.
   - Mehrfaches Absenden verhindern. Beim Spielerwechsel Frage und Eingabefeld aus der sichtbaren Oberfläche entfernen.
4. **Diskussion und Auflösung bauen**
   - Nach der letzten Eingabe die normale Frage und alle Antworten zeigen.
   - Impostor und alternative Frage erst nach Betätigung des Auflösungsbuttons anzeigen.
   - Eine weitere Runde mit derselben Gruppe und die Rückkehr zur Konfiguration ermöglichen.
5. **Oberfläche vereinfachen und prüfen**
   - Einspaltiges Layout, große Berührungsflächen und sichtbare Feldbeschriftungen verwenden.
   - Während der Eingabe den Fortschritt anzeigen, etwa „Spieler 2 von 4“.
   - Fehler direkt am Eingabefeld erklären und Tastaturbedienung ermöglichen.
6. **Lokal testen und für GitHub Pages vorbereiten**
   - Den vollständigen Ablauf im Browser und auf einem Handy durchspielen.
   - Den lokalen Start und die Veröffentlichung in dieser README dokumentieren.
   - Sobald ein GitHub-Repository verfügbar ist, die statischen Dateien veröffentlichen und unter der Pages-Adresse prüfen.

## Abnahmekriterien für den ersten Test

- Eine Gruppe mit drei oder mehr Personen kann mehrere Runden vollständig spielen.
- Pro Runde erhält genau eine Person die alternative Frage; sie sieht keinen Rollenhinweis.
- Beim Weiterreichen sind vorherige Fragen und Antworten verborgen.
- Vor der Diskussion liegen alle Antworten vor; die Auflösung erfolgt separat.
- Innerhalb der geöffneten App wiederholt sich keine Einzelfrage, bis die Gruppe die verbrauchten IDs ausdrücklich zurücksetzt.
- Ungültige Eingaben blockieren den jeweiligen Schritt mit einer verständlichen Meldung.
- Die Oberfläche lässt sich auf einem schmalen Handybildschirm ohne horizontales Scrollen bedienen.
- Die App läuft als statische Website unter einem GitHub-Pages-Unterpfad.

## Hinweise für spätere Codex-Sitzungen

- Diese README beschreibt die vereinbarte Richtung. Vor Änderungen den tatsächlichen Implementierungsstand prüfen und die Dokumentation bei abgeschlossenen Schritten aktualisieren.
- Einfachheit und eine schnell spielbare Version haben Vorrang. Keine zusätzlichen Frameworks, Dienste oder umfangreichen Funktionen ohne konkreten Bedarf einführen.
- Frageninhalte getrennt von der Spiellogik pflegen und stabile Einzelfragen-IDs erhalten.
- Die Auswahl aus unverbrauchten IDs von der Speicherung dieser IDs getrennt halten.
- Dauerhafte Speicherung ist ein geplanter Folgeschritt und keine Voraussetzung für den ersten Test.
- Den privaten Übergabeablauf bei Änderungen besonders prüfen: Ein neuer Spieler darf nicht versehentlich den vorherigen Inhalt sehen.
- Gezielte Prüfungen für Rollenverteilung, Fragenverbrauch und Eingabevalidierung vorsehen. Für reine Gestaltungsänderungen reicht eine passende Sichtprüfung.
- Nächste Schritte: Neue Kombinationen gemeinsam spielen und persönliche Größenordnungen anhand echter Antworten nachjustieren; später die persistente Historie ergänzen. GitHub Pages veröffentlichen, sobald das Repository bereitsteht.
