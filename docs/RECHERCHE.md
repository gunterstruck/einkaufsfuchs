# Weiterentwicklung 0.18–0.20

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
