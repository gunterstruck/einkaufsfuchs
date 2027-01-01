# Weiterentwicklung 0.18–0.21.0

## 0.18 – Transparenz

Ergebnisversion 3 ergänzt `assistent` und `marktPruefungen`. Jeder Bericht nennt
`marktId`, `haendler`, `status` (`vollstaendig`, `teilweise`, `nicht_lesbar`),
`geprueftAm` (Kalendertag), `grund` und `quelle`. Einschränkungen brauchen einen
Grund. Quellen sind HTTPS-Seiten des jeweiligen Händlers oder die ausdrücklich
lokal hinterlegte Quelle genau dieser Filiale. Ein importierter Bericht erlaubt
keine zusätzlichen Hosts. Fehlende Berichte bleiben ungeprüft; Version 1 und 2
werden weiterhin gelesen. Älter als sieben Kalendertage bedeutet veraltet.

Trefferzahlen stammen aus akzeptierten, heute gültigen Angeboten. In der
Gesamtzahl werden gleiche Angebote mehrerer Filialen zusammengefasst. Je Filiale
zählen nur ihre eigenen Treffer. Prüfberichte sind KI-Angaben, keine unabhängige
Händlerbestätigung. Keine Treffer und kein Zugriff sind verschiedene Zustände.

Zwischenablage wird ausschließlich nach Antippen gelesen. Bei verweigerter
Berechtigung erscheint ein manuelles Eingabefeld. Reines JSON und ein eindeutiger
Markdown-Codeblock sind möglich; maximal 256 KiB Text oder Datei. Dateien bleiben
gleichwertig. Ein dauerhaft freigegebener Importordner ist bewusst nicht nötig:
mobile Browser unterstützen ihn nicht durchgängig, und Datei-/Textimport genügt.

Prüfen: `npm test`, `node tools/recherche-lauf.mjs`, bestehende Browserstrecken.
`FOXI_BILDER` kann Screenshots in einen separaten Ausgabeordner lenken.

## 0.19 – Filialen finden und bearbeiten

Bestehende IDs bleiben beim Bearbeiten erhalten. Optionale Felder `adresse`,
`plz`, `ort` und `marktseite` ergänzen alte Datensätze ohne Datenbankwechsel.
`markt` bleibt die kompatible vollständige Filialbezeichnung für alte Exporte.
Manuell hinterlegte Quellen sind bewusste lokale Eingaben. KI-Filialimporte
akzeptieren ausschließlich den offiziellen Host des jeweiligen Händlers;
zusätzliche Hosts aus der Antwort werden weder gespeichert noch erlaubt.

Der separate Vertrag `foxi-maerkte`, Version 1, enthält `erzeugt`, optional
`assistent` und bis zu 24 `maerkte` (höchstens drei je Händler): `haendler`,
`adresse`, `plz`, `ort`, `marktseite`, `angebotsseite`, `status`, `grund`,
`geprueftAm`. Die Auswahl beginnt leer. Doppelte Vorschläge werden zusammengefasst,
bereits gespeicherte Filialen gesperrt. Die angegebene Lesbarkeit wird in der
Auswahl gezeigt; sie ersetzt keinen vollständigen Angebotscheck.

Google erhält Händler und Suchort erst beim Öffnen des Links. Keine eingebettete
Karte, kein API-Schlüssel, kein GPS. Die offiziellen Suchzugänge wurden am
31.12.2026 auf den Händlerseiten geprüft:

- [ALDI Nord](https://www.aldi-nord.de/filialen-und-oeffnungszeiten.html)
- [ALDI Süd](https://www.aldi-sued.de/filialen/de-de/Search)
- [Lidl](https://www.lidl.de/s/de-DE/filialen/)
- [REWE](https://www.rewe.de/marktsuche/)
- [EDEKA](https://www.edeka.de/maerkte/suche/)
- [Kaufland](https://filiale.kaufland.de/) – „Filiale ändern“; dieser Einstieg ist
  über die offizielle FAQ unter „Jetzt Filiale auswählen“ verlinkt.
- [Netto Marken-Discount](https://www.netto-online.de/filialfinder)
- [PENNY](https://www.penny.de/marktsuche)

## 0.20 – Erfahrungen und aktualisierte Aufträge

`rechercheHistorie` in den Einstellungen enthält die letzten acht Berichte pro
Filial-ID, chronologisch nach Prüftag und Ergebniszeitpunkt. Identische Berichte
werden nicht doppelt gezählt. Teilweise Erfolge zählen getrennt. Historie enthält
Händler und Filialadresse: Beim Umzug einer ID werden frühere Adressen nicht als
Erfahrung am neuen Standort ausgegeben. Ein älterer Import ändert nicht das Datum
der tatsächlich letzten Prüfung in „Meine Märkte“. Die Importzusammenfassung
zählt ausschließlich Berichte dieses Ergebnisses; fehlende Berichte werden nicht
durch frühere Erfolge ersetzt. Der Wechsel von `nicht_lesbar` zu `vollstaendig`
erzeugt einmalig eine positive Rückmeldung in der Zusammenfassung.

`profilStand` ist ein exakter, kanonisch sortierter Konfigurationsabdruck als
JSON-Zeichenfolge: Suchort, aktive Märkte mit Seiten, tatsächlich übergebene
Artikel und Wünsche sowie die Wahl häufiger Artikel. Erzeugungszeit und
Kaufgewichte zählen nicht zum Vergleich. Die KI gibt den Wert unverändert zurück.
Ein Hash mit möglichen Kollisionen ist dafür nicht nötig. `rechercheAuftragStand`
merkt den zuletzt erzeugten Übergabestand. Ändert sich die Konfiguration, zeigt
„Mehr“ den Aktualisierungshinweis. Das beweist nicht, dass die externe Routine
wirklich aktualisiert wurde – das bleibt eine bewusste Handlung des Menschen.

Abweichender Profilstand oder ein zeitlich älteres Ergebnis erfordert eine
ausdrückliche Importentscheidung. Bei abweichendem Profil werden Prüfberichte
weder als aktueller Erfolg noch als neue Historie gezählt. Angebote selbst
durchlaufen weiterhin die normale Prüfung und Filialzuordnung. Fehlender
Profilstand bei alten Dateien ist unbekannt, nicht automatisch aktuell; die
Zusammenfassung benennt diese Grenze.

`rechercheAuchHaeufig` steuert die lokale Auswahl. Die Übersicht vor der Übergabe
zählt genau die tatsächlich exportierten Daten: höchstens 40 aktuelle Artikel,
häufig gekaufte ergänzen bis insgesamt 30. Die bestehende Obergrenze hält die
Aufträge handhabbar; keine versteckte Übertragung weiterer Artikel. Fotos und
einzelne Kaufzeitpunkte sind ausgeschlossen, eine Häufigkeitsgewichtung bleibt
Bestandteil des bisherigen Profils. Alle neuen Einstellungen und Berichte gehören
zur Vollsicherung; ältere Sicherungen bleiben gültig. Ergebnis und Historie werden
in einer IndexedDB-Transaktion geschrieben.

## 0.20.1 – Korrekturen aus der Durchsicht

- `profilStand` (`foxi-recherche-2`) enthält nur noch Suchort und aktive Märkte.
  Artikel, Wünsche und Artikelwahl gehören nicht mehr dazu: Die Liste ändert sich
  täglich, deshalb galt zuvor fast jedes Ergebnis als veraltet. Stände aus 0.20.0
  werden weiter gelesen und am selben Kern verglichen (`gleicherProfilStand()`).
- Angebote, Prüfberichte und Filialvorschläge werden einzeln geprüft. Fehlerhafte
  stehen mit Grund in der Zusammenfassung; mehr als drei Filialen je Händler
  werden gekürzt statt alle abzulehnen.
- Angezeigt wird nur, was zu einem noch vorhandenen und aktivierten Markt gehört.
  `gleicheFiliale()` erlaubt dabei eine nachgetragene PLZ, nie einen anderen Ort.
  Das gilt auch für die Historie.
- `sicherungAufraeumen()` entfernt vor Export und Import nur unbrauchbare
  Angebotsdaten. Alle übrigen Teile der Sicherung werden unverändert streng geprüft.

## 0.21.0 – Ergebnis über das Teilen-Menü empfangen (Android)

- Manifest: `share_target` nimmt JSON- und Textdateien sowie geteilten Text an.
- `sw.js` legt den Inhalt in den Zwischenspeicher `foxi-eingang` und leitet auf
  `./#geteilt` um. `src/eingang.js` holt ihn einmal ab und löscht ihn.
- `src/ui/eingang.js` verteilt nach `typ` an die vorhandenen Importe. Es gibt keine
  zweite Prüfung und keine gelockerte.
- Die Anfrage endet im Service Worker. Nur wenn der fehlt (Websitedaten gelöscht,
  Symbol noch da), ginge sie an den Hoster, der sie ohne Verarbeitung ablehnt.
- Android übernimmt Änderungen am Manifest erst mit Verzögerung.

### Praxistest auf dem Smartphone

1. Foxi vollständig schließen (auch andere Fenster) und neu öffnen. Unter „Mehr“
   steht Version 0.21.0. Die vorhandene Liste und Produktwünsche bleiben erhalten.
2. „Meine Märkte“ öffnen, einen Markt bearbeiten oder über die KI Filialen suchen.
   Nur gewünschte Vorschläge antippen; erst dann übernehmen.
3. Artikelumfang wählen, Datenübersicht lesen und Rechercheauftrag kopieren.
   In der persönlichen KI mit Webrecherche ausführen; gespeicherte Routinen
   ebenfalls durch den neuen Auftrag ersetzen.
4. Das vollständige Ergebnis-JSON kopieren und in Foxi „Aus Zwischenablage
   übernehmen“ antippen. Alternativ von Hand einfügen oder Datei auswählen.
   Android: die Datei in der KI-App teilen und EinkaufsFuchs wählen.
5. In der Zusammenfassung vollständige und nicht lesbare Filialen vergleichen.
   Der kurze Hinweis auf der Einkaufsliste öffnet diese Übersicht erneut.
6. Den Ort oder einen Markt ändern: „Mehr“ erinnert jetzt ans Aktualisieren. Eine
   Wiederholung des alten Ergebnisses zeigt den abweichenden Profilstand an.

Browserabnahme unter Windows/Chrome mit mobilem iPhone-13-Profil, Tag und Nacht,
Offline-Neustart, Zwischenablage und Dateialternative. Ein echtes iPhone/Safari
muss der Praxistest abdecken; der Profilname emuliert kein iOS-Betriebssystem.

Abnahme des Standes 0.21.0: 292 Unit-Tests, 113 vollständige Browserprüfungen,
20 Alltagsprüfungen, 8 Updateprüfungen, 37 Prüfungen der Recherchewege und
26 Prüfungen des Eingangs (`tools/eingang-lauf.mjs`) bestanden. Die Browserstrecken kontrollieren JavaScript-/CSP-Fehler und fremde
Netzwerkanfragen. Die lokale Abnahme führt keine echte Händlerrecherche durch;
der Smartphone-Praxistest prüft die tatsächlichen Antworten der gewählten KI.
