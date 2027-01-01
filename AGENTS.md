# Für KI-Agenten und neue Mitarbeitende

Kurze Orientierung. Das Warum steht in [`docs/KONZEPT.md`](docs/KONZEPT.md) –
lies es, bevor du etwas Größeres änderst.

## Was das hier ist

**EinkaufsFuchs** (kurz: **Foxi**) – eine Einkaufsliste als PWA. Vanilla JS,
kein Framework, kein Bauschritt, keine Laufzeit-Abhängigkeit. Artikel werden
durch Antippen einer Kachel hinzugefügt; der Katalog lernt aus dem Abhaken,
was der Haushalt braucht, und sortiert sich danach.

## Die drei Regeln, die nicht verhandelbar sind

**1. Alle Daten bleiben auf dem Gerät.** Keine Cloud, kein Konto, kein
Backend, keine ausgehende Anfrage im Betrieb. Wenn eine Funktion das brechen
würde, wird sie nicht gebaut – sondern über die KI-Brücke gelöst
(`docs/KONZEPT.md`, Kapitel 6).

**2. Einfachheit ist die Hauptfunktion.** Im Zweifel weglassen. Der
Basismodus darf keine einzige Funktion zeigen, die man erklären müsste.

**3. Kein Inline-CSS, kein Inline-JavaScript.** Die Auslieferung setzt
`Content-Security-Policy: default-src 'self'`. Ein `style`-Attribut oder ein
`<script>` im Markup geht live stumm kaputt. Gegenprobe:

```bash
grep -rn "\.style\.\|innerHTML\|<style\|style=" src/ index.html | grep -v "^src/styles"
```

## Wo was hingehört

| | |
|---|---|
| Sichtbare Texte | **nur** `src/texte.js` |
| Farben, Radien, Schatten | `src/styles/farben.css` (Eigenes) |
| `src/styles/stamm/` | **nicht anfassen** – Zeile für Zeile aus TourFuchs |
| Reine Rechenregeln | `src/logik.js` (ohne DOM, deshalb testbar) |
| Angebotscheck | `src/angebotsradar.js` + `src/ui/angebote.js` |
| Zustand + IndexedDB | `src/zustand.js`, `src/db.js` |
| Die drei Bildschirme | `src/ui/liste.js`, `katalog.js`, `mehr.js` |
| Artikelblatt (Details je Artikel) | `src/ui/artikelblatt.js` |
| QR-Code: Erzeuger und Format | `src/qrcode.js`, `src/qrliste.js` |

Drei Bezeichner dürfen **nie** umbenannt werden, auch wenn sie alt aussehen:
`DB_NAME` in `db.js` (sonst verlieren alle Installationen ihre Daten),
`DATEI_TYP` in `logik.js` (sonst weist die App ihre eigenen älteren Dateien
ab) und `QR_TYP` in `qrliste.js` (dasselbe für erzeugte QR-Codes).

**`src/qrcode.js` ist gegen eine unabhängige Umsetzung geprüft.** Wer dort
etwas ändert, muss `tests/qr.test.js` grün halten: Es vergleicht das Bild
Modul für Modul über alle 25 Versionen. Ein „etwas anderer" QR-Code ist kein
QR-Code mehr.

## Loslegen und prüfen

```bash
npm run dev                 # http://localhost:8080 – ohne npm install
npm install && npm test     # 292 Unit-Tests
node tools/durchlauf.mjs    # 113 Prüfungen im echten Browser + Bilder
node tools/alltag-lauf.mjs  # 20 Alltagsprüfungen
node tools/update-lauf.mjs  # 8 Updateprüfungen
node tools/recherche-lauf.mjs # mobile KI-Brücke, Filialauswahl, Historie und Offline-Neustart
node tools/eingang-lauf.mjs # geteilte Dateien empfangen (Android), iPhone-Weg unverändert
```

Für die Prüfstrecke einmalig:
`npm i --no-save playwright && npx playwright install chromium`

Wo schon ein Chromium liegt, sagt es `FOXI_CHROMIUM=/pfad/zu/chrome` – alle
Browserläufe verstehen die Variable.

**Beides muss grün sein, bevor du pushst.** Die Prüfstrecke hat in diesem
Projekt drei echte Fehler gefunden, die kein Nachdenken gefunden hätte – sie
fährt einen echten Browser, misst die Zwischenablage, zählt jede
Netzwerkanfrage und lässt bei jedem Konsolenfehler durchfallen.

## Nie direkt auf `main` – immer Branch und Pull Request

`main` ist die Live-Version: Vercel veröffentlicht jeden Commit sofort auf
foxi-psi.vercel.app. Ein Push auf `main` ist deshalb kein Speichern, sondern
eine Auslieferung an alle. Jede Änderung geht über einen eigenen Branch und
einen Pull Request – auch die kleine, auch die eilige, auch die eigene.

```bash
git switch -c thema/kurzer-name
# ändern, testen
git push -u origin thema/kurzer-name
```

Den Pull Request eröffnet ein Mensch auf GitHub; **`gh` ist hier nicht
installiert**, also keinen `gh pr create`-Befehl vorschlagen. Nach dem Push
den Branchnamen nennen und den Link zum Aufmachen mitgeben.

## Häufige Stolpersteine

- **Nicht auf das Bild warten, sondern auf den Zustand.** Kacheln färben sich
  absichtlich um, bevor geschrieben ist.
- **`fullPage`-Screenshots funktionieren nicht** – es scrollt der Bereich,
  nicht die Seite.
- **Zwei Namen:** `app.name` (EinkaufsFuchs) nach außen, `app.kurz` (Foxi)
  im Gebrauch. Die Kopfzeile wechselt bei 420 px.

## Was zurück in die App fließt, muss überprüfbar sein

Der Angebotscheck nimmt ein Ergebnis vom Agenten **wieder in die App** auf.
Deshalb gilt dort das Gegenteil der offenen Klartext-Exporte:
`pruefeAngebotsergebnis()` nimmt ein Angebot nur an, wenn jedes Feld trägt –
Preis, Währung, lesbarer Grundpreis, Gültigkeitszeitraum, Trefferart – und
die **Quelle per HTTPS auf einer Erlaubnisliste offizieller Händler-Hosts**
liegt oder für genau diesen eigenen Laden ausdrücklich lokal hinterlegt wurde. Eine Ergebnisdatei darf sich keine Quellen selbst erlauben.
`bereinigeAngebotsergebnis()` wendet dieselben Regeln je Eintrag an: Fehlerhaftes
fällt mit Grund heraus, der Rest bleibt.  Wer diese Prüfung lockert, hebelt den einzigen Schutz aus, den die App
gegen erfundene Preise hat. Details: `docs/KONZEPT.md`, Kapitel 6.7.

## Der Teil, der außerhalb dieses Repos lebt

Preise, Angebote und Weltwissen holt ein **KI-Agent im Hintergrund** – eine
geplante Routine, die zweimal wöchentlich läuft. Die App kennt ihn nicht und
baut nie eine Verbindung zu ihm auf; ein Mensch trägt Klartext per
Zwischenablage hinüber. Warum das so gebaut ist und was beim Betrieb der
Routine schiefgeht, steht in `docs/KONZEPT.md`, Kapitel 6.

**Wichtig dabei:** An die Exporte wird **nie** eine vorformulierte Frage
angehängt. Zwei Tests halten das fest.
