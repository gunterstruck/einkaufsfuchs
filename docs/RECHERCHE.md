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
