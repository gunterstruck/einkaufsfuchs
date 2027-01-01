/**
 * Alle sichtbaren Texte an einem Ort.
 *
 * EinkaufsFuchs spricht Deutsch. Eine Übersetzung (z. B. international als
 * „BuyFuchs“) soll später keine Suche durch dreißig Dateien werden. Deshalb
 * steht hier jeder Satz, den ein Mensch zu sehen bekommt, und nirgendwo sonst.
 */

export const SPRACHE = 'de';

const DE = {
    app: {
        name: 'EinkaufsFuchs',
        kurz: 'EinkaufsFuchs',
        anspruch: 'Einkauf',
        titel: 'EinkaufsFuchs – Einkaufsliste'
    },

    tiefe: {
        basis: '🌱 Basis',
        experte: '🛠️ Experte',
        beschriftung: 'Ansichtstiefe wählen',
        hinweis: 'Basis zeigt nur Liste und Katalog · Experte blendet zusätzliche Angaben ein',
        gewechseltZuBasis: 'Basis. Nichts geht verloren – es wird nur weniger angezeigt.',
        gewechseltZuExperte: 'Experte. Produktwünsche, Rezepte und Fotos sind jetzt da.'
    },

    bereiche: {
        liste: 'Liste',
        katalog: 'Katalog',
        weg: 'Weg',
        mehr: 'Mehr',
        beschriftung: 'Bereiche'
    },

    liste: {
        titel: 'Einkaufsliste',
        leerTitel: 'Noch nichts auf der Liste',
        leerText: 'Tipp im Katalog auf eine Kachel – der Artikel steht sofort hier.',
        leerKnopf: 'Zum Katalog',
        leerWegKnopf: '🧭 Der Weg – so funktioniert’s',
        erledigt: 'Erledigt',
        erledigtAufraeumen: 'Erledigte entfernen',
        erledigteEntfernt: 'Erledigte entfernt',
        abgehakt: (name) => `${name} abgehakt`,
        zurueckgeholt: (name) => `${name} zurück auf der Liste`,
        entfernt: (name) => `${name} entfernt`,
        offeneAnzahl: (n) => (n === 1 ? '1 Artikel offen' : `${n} Artikel offen`),
        artikelEntfernen: 'Von der Liste nehmen',
        stimmeOffen: (name) => `${name} – antippen zum Abhaken`,
        stimmeErledigt: (name) => `${name} – erledigt, antippen zum Zurückholen`,
        stimmeMenge: (name) => `Produktwunsch und Foto für ${name}`
    },

    katalog: {
        titel: 'Katalog',
        suche: 'Artikel suchen…',
        sucheBeschriftung: 'Im Katalog suchen',
        oftGebraucht: 'Oft gebraucht',
        keinTreffer: 'Nichts gefunden.',
        keinTrefferAnlegen: (name) => `„${name}" anlegen`,
        angelegt: (name) => `${name} angelegt und auf der Liste`,
        hinzugefuegt: (name) => `${name} auf der Liste`,
        entfernt: (name) => `${name} von der Liste genommen`,
        aufDerListe: 'auf der Liste'
    },

    weg: {
        eyebrow: 'EinkaufsFuchs · Der Weg',
        headline: 'Entspannt einkaufen – ganz ohne Cloud.',
        subline: 'Einmal einrichten, im Laden einhändig abhaken und bei Bedarf per QR-Code teilen. Alles bleibt sicher auf deinem Gerät.',
        heroCta: '📝 Direkt zur Einkaufsliste',
        filmKnopf: '🎬 Film ansehen (1 Minute)',
        introTitle: 'So funktioniert dein EinkaufsFuchs',
        introSub: 'Scrolle den Weg entlang – fünf Stationen vom ersten Tipp bis zum fertigen Einkauf.',
        punktDach: (n) => `Station ${n}`,
        zielDach: 'Ziel',
        startLabel: 'Start',
        schrittVon: (n) => `Station ${n} von 5`,
        zielLabel: 'Ziel erreicht',
        zurListe: '📝 Zur Einkaufsliste',
        zumKatalog: '🧺 Katalog öffnen',
        schritt1Titel: 'Kacheln antippen statt tippen',
        schritt1Text: 'Im Katalog warten über 480 alltägliche Artikel als große Kacheln. Ein Tipp legt Milch, Äpfel oder Brot sofort auf deine Liste – bequem mit einer Hand.',
        karte1Badge: '480+ Artikel lokal',
        karte1Kacheln: ['🥛 Milch ✓', '🍎 Äpfel ✓', '🥖 Brot', '🧀 Käse'],
        schritt2Titel: 'Sortiert nach deinem Supermarkt',
        schritt2Text: 'Deine Liste ordnet sich nach deinem Laufweg im Laden. Nach drei Einkäufen lernt EinkaufsFuchs sogar deine persönliche Reihenfolge – rein lokal auf dem Handy.',
        karte2Badge: 'Laufweg im Laden',
        karte2Zeilen: ['1. 🥬 Obst & Gemüse', '2. 🥛 Kühlregal & Milch', '3. 🥖 Backwaren'],
        schritt3Titel: 'Basis für Ruhe, Experte für Details',
        schritt3Text: 'Oben rechts wechselst du jederzeit: „Basis“ hält im Laden alles schlank. „Experte“ öffnet Produktwünsche, eigene Fotos, Rezepte und Favoriten.',
        karte3Chips: ['Rezepte', 'Produktfotos', 'Wiederkauf-Takt'],
        schritt4Titel: 'Teilen per QR-Code – ohne Server',
        schritt4Text: 'Einer plant, der andere kauft ein: Kamera auf den QR-Code halten oder Link senden. Fotos, Ort und Kaufhistorie bleiben dabei immer privat bei dir.',
        karte4Badge: 'Direkt von Gerät zu Gerät',
        karte4Chips: ['Kein Konto', 'Keine Cloud', '100 % offline'],
        schritt5Titel: 'Wochenangebote & alles griffbereit',
        schritt5Text: 'Auf Wunsch prüfst du mit deinem eigenen KI-Assistenten aktuelle Angebote deiner Märkte – und siehst passende Treffer direkt neben jedem Artikel.',
        karte5Zeilen: [
            '🧺 Über 480 Artikel & eigene Rezepte',
            '📱 Einhändig & offline im Supermarkt',
            '🛡️ Streng lokal · Zero Tracking'
        ]
    },

    mehr: {
        updateHinweis: 'Neue Fassungen werden vorbereitet und nach dem Schließen aller EinkaufsFuchs-Fenster aktiviert. Laufende Eingaben werden nicht durch Updates unterbrochen.',
        titel: 'Mehr',
        ueberTitel: 'Über EinkaufsFuchs',
        ueberText:
            'EinkaufsFuchs ist deine Einkaufsliste für Haushalt, Familie und WG. ' +
            'Alles, was du eingibst, bleibt auf diesem Gerät: kein Konto, kein Login, ' +
            'keine Cloud, keine Werbung, keine Auswertung. EinkaufsFuchs funktioniert komplett ohne Internet.',
        datenTitel: 'Deine Daten',
        listeLeeren: 'Liste leeren',
        listeLeerenFrage: 'Alle Artikel von der Liste nehmen?',
        listeGeleert: 'Liste ist leer',
        allesZuruecksetzen: 'EinkaufsFuchs zurücksetzen',
        allesZuruecksetzenFrage:
            'Liste, Kaufhistorie und eigene Artikel löschen und den Katalog neu aufsetzen?',
        allesZurueckgesetzt: 'EinkaufsFuchs ist zurückgesetzt',
        version: (v) => `Version ${v}`,
        lizenz: 'MIT-Lizenz · frei zu benutzen und weiterzugeben',
        datenschutzLink: 'Datenschutz',
        familieLink: 'Günter Struck · Fuchs-Familie'
    },

    /* Der Kurzfilm. Jeder Satz unter `saetze` ist zugleich der Sprechertext:
       Wer ihn ändert, muss ihn mit `node tools/stimme.mjs` neu aufnehmen –
       ein Test vergleicht Text und Aufnahme. */
    film: {
        titel: 'So funktioniert EinkaufsFuchs',
        kopf: '🎬 Beispielliste',
        startText: 'Ein kurzer Film mit Ton, gut eine Minute. Deine eigene Liste bleibt dabei unberührt.',
        starten: '▶ Film starten',
        ohneTon: 'Ohne Ton ansehen',
        zurApp: 'Zurück zur App',
        pause: 'Film anhalten',
        weiter: 'Film fortsetzen',
        beenden: 'Film beenden',
        stimmeAus: 'Stimme ausschalten',
        stimmeAn: 'Stimme einschalten',
        schlussTitel: 'Jetzt bist du dran',
        schlussText: 'Der Film lief mit Beispielen. Deine eigene Liste ist unverändert.',
        selbst: '📝 Zu meiner Einkaufsliste',
        nochmal: '↺ Noch einmal ansehen',
        fehlerTitel: 'Der Film ist hängen geblieben',
        fehlerText: 'Deine eigene Liste ist unverändert. Versuch es noch einmal oder leg direkt los.',
        stimmeQuelle: 'Stimme: Thorsten-Voice (CC0), mit Piper künstlich erzeugt',
        saetze: {
            start: 'Willkommen beim EinkaufsFuchs! In gut einer Minute zeige ich dir, wie er funktioniert.',
            kacheln: 'Tippe im Katalog an, was du brauchst. Ein Tipp, und der Artikel steht auf deiner Liste.',
            suche: 'Über 480 Artikel sind schon da. Am schnellsten findest du sie mit der Suche.',
            liste: 'Deine Liste ist nach Abteilungen sortiert: erst das Obst, dann Brot, dann Milch. So läufst du keinen Weg doppelt.',
            abhaken: 'Im Laden hakst du mit einem Tipp ab. Vertippt? Noch ein Tipp, und der Artikel ist wieder da.',
            lernen: 'Dabei lernt der Fuchs mit: Was du oft kaufst, steht nach ein paar Einkäufen ganz oben.',
            experte: 'Für den Alltag reicht Basis. Unter Experte findest du mehr, zum Beispiel Rezepte und Produktfotos.',
            teilen: 'Jemand anderes geht einkaufen? Dann zeig den QR-Code: abscannen, übernehmen, fertig.',
            privat: 'Und alles bleibt auf deinem Gerät: kein Konto, keine Werbung, keine Cloud.',
            ende: 'Das war schon alles. Viel Spaß beim Einkaufen!'
        }
    },

    farbwelt: {
        pastel: 'Pastell-Tag',
        night: 'Sternennacht',
        meldung: (name) => `Farbwelt: ${name}`,
        beschriftung: (name) => `Farbwelt wechseln (aktuell ${name})`,
        himmelAus: '🎈 Hintergrund-Animation ausschalten',
        himmelAn: '🎈 Hintergrund-Animation einschalten'
    },

    rezepte: {
        titel: 'Rezepte',
        erklaerung: 'Ein Tipp legt alle Zutaten auf einmal auf die Liste.',
        leer: 'Noch keine Rezepte. Leg deine aktuelle Liste als Rezept ab.',
        ausListe: 'Aktuelle Liste als Rezept sichern',
        ausListeLeer: 'Dafür muss etwas auf der Liste stehen.',
        nameFrage: 'Wie soll das Rezept heißen?',
        namePlatzhalter: 'z. B. Sonntagsfrühstück',
        gesichert: (name) => `„${name}" gesichert`,
        uebertragen: (name, n) =>
            n === 0 ? `Alles aus „${name}" steht schon auf der Liste`
                : n === 1 ? `1 Zutat aus „${name}" auf die Liste`
                    : `${n} Zutaten aus „${name}" auf die Liste`,
        loeschen: 'Löschen',
        loeschenFrage: (name) => `Rezept „${name}" löschen?`,
        geloescht: (name) => `„${name}" gelöscht`,
        zutaten: (n) => (n === 1 ? '1 Zutat' : `${n} Zutaten`)
    },

    kategorien: {
        titel: 'Reihenfolge im Laden',
        erklaerung:
            'Zieh die Kategorien in die Reihenfolge, in der du den Laden abläufst. ' +
            'Die Liste sortiert sich danach.',
        griff: (name) => `${name} verschieben`,
        hoch: 'Nach oben',
        runter: 'Nach unten',
        gespeichert: 'Reihenfolge gemerkt',
        zuruecksetzen: 'Ursprüngliche Reihenfolge'
    },

    teilen: {
        titel: 'Teilen und Sichern',
        erklaerung:
            'EinkaufsFuchs verschickt nichts von selbst. Die Liste wird zu einer Datei, ' +
            'und du entscheidest, wohin sie geht.',
        alsDatei: 'Liste als Datei teilen',
        alsText: 'Liste als Text kopieren',
        importieren: 'Datei einlesen',
        dateiName: (datum) => `einkaufsfuchs-liste-${datum}.json`,
        kopiert: 'Liste in der Zwischenablage',
        kopiertArtikel: (name) => `„${name}" kopiert`,
        geteilt: 'Geteilt',
        abgebrochen: 'Nicht geteilt',
        leerNichtsZuTeilen: 'Die Liste ist leer.',
        geladen: 'Datei geladen',
        keineFoxiDatei: 'Das ist keine EinkaufsFuchs-Datei.',
        kaputteDatei: 'Die Datei lässt sich nicht lesen.',
        langDrueckenHinweis: 'Lange auf eine Kachel drücken kopiert den Artikelnamen.',
        stammartikel: 'Stammartikel kopieren',
        stammartikelLeer: 'Dafür muss erst ein paar Mal abgehakt worden sein.',
        stammartikelKopiert: (n) =>
            n === 1 ? '1 Stammartikel in der Zwischenablage' : `${n} Stammartikel in der Zwischenablage`
    },

    qr: {
        knopf: 'Liste an ein anderes Gerät',
        titel: 'Liste an ein anderes Gerät',
        erklaerung:
            'Im selben Raum: Halte die Kamera des anderen Geräts darauf – die gewöhnliche ' +
            'Kamera-App genügt. Unterwegs: Schick denselben Inhalt als Link.',
        ohneFotos: 'Fotos, Kaufhistorie und dein Ort fahren nicht mit.',
        linkSenden: 'Als Link senden',
        linkKopiert: 'Link in der Zwischenablage',
        linkGegenseite: 'Am anderen Ende: Link kopieren, den eigenen EinkaufsFuchs öffnen, „Link einfügen".',
        linkEinfuegen: 'Link einfügen',
        linkTitel: 'Link einfügen',
        linkPlatzhalter: 'https://…#lz=…',
        linkHinweis: 'Kopiere den Link aus der Nachricht und füge ihn hier ein.',
        linkUebernehmen: 'Liste lesen',
        linkKeineListe: 'In diesem Link steckt keine EinkaufsFuchs-Liste.',
        artikelZahl: (n) => (n === 1 ? '1 Artikel' : `${n} Artikel`),
        bildBeschriftung: (n) =>
            n === 1 ? 'QR-Code mit 1 Artikel' : `QR-Code mit ${n} Artikeln`,
        zuLang: 'Diese Liste ist zu lang für einen QR-Code. Teile sie als Datei.',
        ungueltig: 'Dieser Link enthält keine gültige EinkaufsFuchs-Liste.',
        zuAlt: 'Dieses Gerät ist zu alt für gepackte Codes. Teilt die Liste als Datei.',
        mehrteilig: 'Dieser Code gehört zu einer mehrteiligen Liste. Diese Fassung liest nur einteilige.'
    },

    ort: {
        titel: 'Dein Ort',
        erklaerung:
            'Nur für die Texte, die du selbst weitergibst: Steht hier eine Postleitzahl, ' +
            'trägt sie der kopierte Text mit – dann weiß das Gegenüber, um welche Läden es geht. ' +
            'EinkaufsFuchs selbst fragt damit nichts ab und schickt nichts weg.',
        platzhalter: 'z. B. 45136 Essen',
        beschriftung: 'Postleitzahl und Ort',
        gemerkt: 'Ort gemerkt',
        geloescht: 'Ort entfernt'
    },

    sicherung: {
        exportieren: 'Alles auf diesem Gerät sichern',
        wiederherstellen: 'Vollsicherung wiederherstellen',
        hinweis: 'Eine geteilte Liste ist keine Sicherung. Die Vollsicherung enthält auch Kaufhistorie, Rezepte, Fotos und Einstellungen. Bewahre sie privat auf; sie ist nicht verschlüsselt.',
        ersetzt: (artikel, liste) => 'Diese Sicherung enthält ' + artikel + ' Artikel und ' + liste + ' Listeneinträge. Sie ersetzt sämtliche lokalen Daten. Sichere deinen bisherigen Stand zuerst und schließe andere EinkaufsFuchs-Fenster.',
        bestaetigen: 'Lokale Daten durch Sicherung ersetzen',
        fehler: 'Die Sicherung konnte nicht verarbeitet werden. Deine bisherigen Daten bleiben bei fehlgeschlagener Wiederherstellung erhalten.'
    },

    austausch: {
        titel: n => 'Änderungen prüfen (' + n + ')',
        vergleich: 'Verglichen mit dem zuletzt von diesem Gerät übernommenen Stand.',
        ersterStand: 'Erste Liste von diesem Gerät. Prüfe, was du übernehmen möchtest.',
        eigenerStand: 'Diese Liste stammt von diesem Gerät.',
        alterStand: 'Diesen oder einen neueren Stand hast du bereits übernommen.',
        neu: name => 'Neu: ' + name,
        geaendert: name => 'Geändert: ' + name,
        entfernt: name => 'Entfernt: ' + name,
        vorher: menge => 'Vorher: ' + menge,
        nachher: menge => 'Gesendet: ' + menge,
        lokal: (menge, erledigt) => 'Bei dir: ' + menge + (erledigt ? ' (bereits erledigt)' : ''),
        konflikt: 'Auch bei dir geändert. Nur anhaken, wenn der gesendete Stand gewinnen soll.',
        regel: 'Nur angehakte Änderungen werden übernommen. Entfernte Artikel und Konflikte sind zunächst nicht ausgewählt. Andere eigene Artikel bleiben erhalten.',
        uebernehmen: 'Auswahl übernehmen',
        erledigt: n => n + ' Änderungen übernommen'
    },

    alltag: {
        wiederTitel: n => 'Diese Woche wieder? (' + n + ')',
        rhythmus: (name, tage, seit) => name + ': ungefähr alle ' + tage + ' Tage gekauft, zuletzt vor ' + seit + ' Tagen.',
        dazu: name => name + ' auf die Liste',
        genug: 'Noch genug',
        ladenTitel: 'In welchem Laden?',
        unterwegs: 'Dein Einkauf läuft',
        unbekannterLaden: 'Gespeicherter Laden',
        starten: 'Einkauf starten',
        beenden: 'Einkauf beenden',
        lernenErklaerung: 'EinkaufsFuchs merkt sich nur hier auf dem Gerät die Reihenfolge beim Abhaken. Nach drei Einkäufen kann er einen Laufweg für diesen Laden vorschlagen.',
        laufwegVorschlag: name => 'Gelernten Laufweg für ' + name + ' verwenden?',
        laufwegMerken: 'Diesen Laufweg merken'
    },

    filialen: {
        auftragOrt: ort => `Ort oder PLZ: ${ort}`,
        auftragSuche: 'Recherchiere jetzt im Internet bis zu drei passende Filialen pro ausgewähltem Händler. Vollständige Straßenadresse mit Hausnummer, PLZ und Ort, offizielle Marktseite und möglichst direkte Angebotsseite ermitteln. Aktuelle Lesbarkeit prüfen, technische Zugriffsbeschränkungen nicht umgehen. Keine Angaben erfinden.',
        auftragAuswahl: 'Bei Mehrdeutigkeit Auswahlmöglichkeiten zurückgeben. Keine Filiale eigenmächtig festlegen: Der Mensch wählt erst in Foxi. Nur offizielle HTTPS-Seiten des jeweiligen Händlers verwenden; keine fremden Quellen freischalten.',
        auftragFormat: 'Erzeuge foxi-maerkte.json und zusätzlich vollständig kopierbares JSON in diesem Format. status ist vollstaendig, teilweise oder nicht_lesbar; Einschränkungen begründen. Unbekannte Angebotsseite leer lassen. Ohne verifizierbare Marktseite keinen Vorschlag erzeugen.',
        bearbeiten: 'Markt bearbeiten', entfernen: 'Entfernen',
        entfernenTitel: 'Markt entfernen',
        entfernenFrage: (h, m) => `${h} · ${m} entfernen? Seine Angebote und Prüfberichte erscheinen dann nicht mehr.`,
        verwenden: (h, m) => `${h} ${m} verwenden`,
        adresse: 'Straße und Hausnummer (optional)', plz: 'PLZ (optional)', ort: 'Ort',
        marktseite: 'Offizielle Marktseite', angebotsseite: 'Direkte Angebotsseite', aktiv: 'Für Angebotscheck verwenden',
        maps: '📍 Auf Google Maps suchen', offizielleSuche: 'Offizielle Filialsuche öffnen',
        linksHinweis: 'Erst beim Antippen öffnet sich die externe Seite. Google erhält dann Händler und Suchort. Es wird kein Standort automatisch ermittelt.',
        plzFehler: 'Bitte eine fünfstellige PLZ eingeben oder das Feld leer lassen.',
        speicherFehler: 'Bitte Adresse und Eingaben prüfen. Dieselbe Filiale darf nur einmal gespeichert sein; höchstens 200 Märkte.',
        kiTitel: '✨ Mit meiner KI Filialen finden',
        kiIntro: 'Ort oder PLZ und Händler wählen, Auftrag kopieren und deiner KI geben. Danach ihr JSON einlesen und die gewünschten Filialen antippen.',
        kiDaten: 'Der Auftrag enthält nur den hier eingegebenen Suchort und die gewählten Händler. Keine Einkaufsliste, Produktwünsche oder Kaufhistorie.',
        auswahlFehlt: 'Bitte einen Ort und mindestens einen Händler wählen.',
        auswahlTitel: 'Welche Filialen möchtest du übernehmen?',
        auswahlHinweis: 'Keine Filiale ist vorausgewählt. Prüfe Adresse und offizielle Seiten. Die Lesbarkeit ist eine Angabe der KI aus der Filialsuche; der nächste Angebotscheck prüft erneut.',
        bereitsVorhanden: 'Bereits gespeichert', uebernehmen: 'Ausgewählte Filialen übernehmen',
        nichtsGewaehlt: 'Tippe zuerst die gewünschten Filialen an.', uebernommen: n => `${n} Filialen lokal übernommen.`,
        importFehler: 'Das ist kein Filialergebnis für EinkaufsFuchs.',
        nichtsBrauchbar: grund => `Kein Vorschlag brauchbar: ${grund}.`,
        keineVorschlaege: 'Die KI hat keine Filialen gefunden.',
        importTitel: 'Filialergebnis einfügen', jsonLabel: 'JSON des Filialassistenten', pruefen: 'Filialvorschläge prüfen'
    },

    eingang: {
        titel: 'Geteiltes Angebotsergebnis',
        unlesbar: 'Darin steckt kein Ergebnis und keine Liste für EinkaufsFuchs.'
    },
    recherche: {
        daten: (m, liste, oft, ort) => `Dieser Auftrag enthält: ${m} ausgewählte Märkte · ${liste} Artikel der aktuellen Einkaufsliste · ${oft} häufig gekaufte Artikel · Ort: ${ort}`,
        keinOrt: 'nicht eingetragen', auchHaeufig: 'Auch häufig gekaufte Artikel berücksichtigen', nurListe: 'Nur aktuelle Einkaufsliste prüfen',
        datenHinweis: 'Artikel enthalten Produktwünsche und eine Gewichtung der Häufigkeit; einzelne Kaufzeitpunkte und Fotos bleiben auf dem Gerät. Marktadressen sind enthalten. EinkaufsFuchs überträgt nichts automatisch. Höchstens 40 aktuelle Artikel; häufig gekaufte ergänzen den Auftrag bis insgesamt 30 Artikel.',
        auftragVeraltet: 'Deine Märkte oder dein Ort haben sich geändert. Aktualisiere bitte auch deinen gespeicherten KI-Auftrag.',
        altesErgebnis: 'Ergebnis aus einem älteren Recherchestand',
        altesErgebnisText: 'Dieses Ergebnis gehört zu einer anderen Recherchekonfiguration oder ist älter als dein zuletzt übernommenes Ergebnis. Deine Märkte oder dein Ort können inzwischen geändert sein. Aktualisiere dann deinen gespeicherten KI-Auftrag. Bei anderer Konfiguration werden Prüfberichte nicht als aktueller Erfolg oder neue Erfahrung gezählt.',
        trotzdem: 'Älteres Ergebnis trotzdem übernehmen',
        profilUnbekannt: 'Dieses Ergebnis enthält keinen Profilstand. Ob es zu deinen aktuellen Märkten gehört, lässt sich nicht prüfen.',
        fehlerTitel: n => n === 1 ? '1 Eintrag nicht übernommen' : `${n} Einträge nicht übernommen`,
        fehlerZeile: (name, grund) => `${name || 'Ohne Namen'}: ${grund}`,
        fehlerWeitere: n => n === 1 ? 'und 1 weiterer' : `und ${n} weitere`,
        fehler_angaben: 'Angaben fehlen oder sind unlesbar',
        fehler_preis: 'kein lesbarer Preis in Euro',
        fehler_grundpreis: 'kein lesbarer Grundpreis (erwartet z. B. „0,99 €/l“)',
        fehler_zeitraum: 'kein gültiger Zeitraum',
        fehler_quelle: 'keine offizielle Seite des Händlers als Quelle',
        fehler_bericht: 'Prüfbericht unvollständig oder doppelt',
        fehler_haendler: 'unbekannter Händler',
        fehler_adresse: 'Adresse unvollständig (Hausnummer, PLZ oder Ort)',
        fehler_zuviele: 'mehr als drei Filialen dieses Händlers',
        bilanz: (n, alle, teilweise) => `${n === alle ? '🟢' : n > 0 ? '🟡' : '🟠'} ${n} von ${alle} vollständig geprüft · ${teilweise} teilweise`,
        wiederLesbar: (h, m) => `🦊 Gute Nachrichten! Deine KI konnte diesmal auch die Angebote deines ${h}-Marktes lesen: ${m}.`,
        vollstaendig: '🟢 Vollständig geprüft',
        teilweise: '🟡 Teilweise geprüft',
        nicht_lesbar: '🔴 Nicht lesbar',
        ungeprueft: '⚪ Noch nicht geprüft',
        veraltet: '🕒 Veraltete Prüfung (älter als sieben Tage)',
        datum: d => `Zuletzt geprüft: ${d}`,
        treffer: n => `${n} passende, aktuell gültige Angebote`,
        assistent: name => `KI-Assistent: ${name}`,
        importTitel: '🦊 Deine Wochenangebote sind da!',
        summe: (n, v, alle) => `${n} passende Angebote gefunden. ${v} von ${alle} Märkten vollständig geprüft.`,
        zeile: (h, m, s, n) => `${h} · ${m}: ${s} · ${n} Angebote`,
        luecken: 'Bei unvollständig, nicht oder veraltet geprüften Märkten können weitere Angebote vorhanden sein. Prüfberichte sind Angaben der KI; EinkaufsFuchs prüft Format und Quelle.',
        listenhinweis: (n, v, alle) => `🏷️ ${n} Angebote · ${v} von ${alle} Märkten vollständig geprüft`
    },

    angebote: {
        sonstigerLaden: 'Sonstiger Laden',
        nameUndAdresse: 'Name des Ladens und genaue Adresse',
        eigeneQuelle: 'Offizielle Angebotsseite (optional, https://…)',
        quelleFehler: 'Bitte eine vollständige HTTPS-Adresse ohne Zugangsdaten eingeben.',
        quellenHinweis: 'Bei sonstigen Läden bitte Name und Adresse angeben. Für den Angebotscheck zusätzlich die offizielle Händlerseite hinterlegen. EinkaufsFuchs prüft das Format und die Quelle, nicht die Preise beim Händler.',
        titel: 'Wochenangebote mit KI',
        erklaerung:
            'EinkaufsFuchs erstellt den Rechercheauftrag. Ein KI-Assistent prüft öffentliche Angebotsseiten. ' +
            'Du übernimmst seine Treffer anschließend wieder in EinkaufsFuchs.',
        einfuehrung:
            'Einmal geführt einrichten – danach genügen im Alltag Auftrag kopieren und Ergebnis übernehmen.',
        datenschutz:
            'Im Auftrag stehen nur dein gespeicherter Ort, aktivierte Märkte und passende Produktwünsche – kein Foto und keine Wohnadresse.',
        gefuehrtEinrichten: 'Geführt einrichten',
        soGehts: 'So funktioniert’s',
        auftragTitel: 'EinkaufsFuchs-Rechercheauftrag',
        auftragKopieren: 'Rechercheauftrag kopieren',
        auftragKopiert: 'Rechercheauftrag in der Zwischenablage',
        anAppSenden: 'An KI-App senden',
        auftragGesendet: 'Auftrag übergeben – in der KI-App absenden',
        erneutPruefen: 'Erneut recherchieren',
        ergebnisEinfuegen: 'Aus Zwischenablage übernehmen',
        ergebnisdatei: 'Ergebnisdatei auswählen',
        ergebnisTitel: 'Ergebnis des KI-Assistenten übernehmen',
        ergebnisPlatzhalter: '{ "typ": "foxi-angebote", … }',
        ergebnisBeschriftung: 'Ergebnis des KI-Recherche-Assistenten',
        uebernehmen: 'Angebote übernehmen',
        ergebnisUngueltig: 'Das ist kein gültiges EinkaufsFuchs-Angebotsergebnis.',
        ergebnis_fremd: 'Das ist kein Angebotsergebnis für EinkaufsFuchs.',
        ergebnis_zuNeu: 'Dieses Ergebnis braucht eine neuere EinkaufsFuchs-Fassung.',
        ergebnis_kaputt: 'Dem Angebotsergebnis fehlen Pflichtangaben.',
        nichtsBrauchbar: (n, grund) => (n === 1 ? 'Das Angebot ist' : `Alle ${n} Angebote sind`) + ` unbrauchbar: ${grund}.`,
        ergebnisZuGross: 'Die Ergebnisdatei ist zu groß.',
        ergebnisUebernommen: (n, ausgelassen = 0) =>
            (n === 1 ? '1 aktuelles Angebot übernommen' : `${n} aktuelle Angebote übernommen`) +
            (ausgelassen > 0
                ? ` · ${ausgelassen} ohne Filiale aus „Meine Märkte“ ausgelassen`
                : ''),
        nichtGelesen: (n) =>
            n === 1 ? '1 Filiale konnte der Assistent nicht lesen' : `${n} Filialen konnte der Assistent nicht lesen`,
        nochKeinErgebnis: 'Noch kein Ergebnis eingelesen.',
        keineAktuellen: 'Das letzte Ergebnis enthält keine heute gültigen Treffer.',
        statusAktuell: (angebote, artikel, datum, bis) =>
            `${angebote} aktuelle Angebote für ${artikel} Artikel · gültig bis ${bis} · übernommen ${datum}`,
        meineMaerkte: (n) => `Meine Märkte (${n})`,
        maerkteHinweis: 'Nur aktivierte Märkte und ihr Ort werden in den kopierten Rechercheauftrag aufgenommen.',
        marktHinzufuegen: 'Markt hinzufügen',
        haendler: 'Händler',
        marktBeschriftung: 'Filiale oder Adresse',
        marktPlatzhalter: 'z. B. Steeler Straße 187, Essen',
        marktLokal: 'Die Auswahl bleibt in EinkaufsFuchs auf diesem Gerät. Erst du selbst übergibst sie mit dem kopierten Auftrag an eine KI.',
        marktFehlt: 'Bitte gib die Filiale oder Adresse an.',
        marktGespeichert: 'Markt lokal gespeichert.',
        angeboteAnzeigen: (n) => n === 1 ? '1 Angebot anzeigen' : `${n} Angebote anzeigen`,
        filialenAnzeigen: 'Filialen mit Adresse anzeigen',
        trefferAlternative: 'Alternative',
        niedrigsterGrundpreis: 'Günstigstes gefundenes Angebot (nach Grundpreis)',
        gueltigBis: (datum) => `bis ${datum}`,
        quelle: 'Quelle',
        listenTreffer: (preis, filiale, bis) => `Angebot · ${preis} · ${filiale} · bis ${bis}`,
        listenAlternative: (preis, filiale, bis) => `Alternative · ${preis} · ${filiale} · bis ${bis}`,
        listenMehrere: (n, preis, filiale, bis) => `${n} Angebote · ab ${preis} bei ${filiale} · bis ${bis}`,
        keineMaerkte: 'Lege zuerst mindestens einen Markt unter „Meine Märkte“ an.',

        hilfeTitel: 'Wochenangebote mit KI einrichten',
        hilfeIntro:
            'Ein KI-Recherche-Assistent kann denselben Auftrag regelmäßig ausführen und EinkaufsFuchs ein Ergebnis zum Einlesen zurückgeben.',
        hilfeDatenschutz:
            'Erst wenn du den kopierten Auftrag in eine KI einfügst, verlassen die darin sichtbaren Angaben dein Gerät. EinkaufsFuchs überträgt nichts automatisch.',
        schritt1Titel: 'Auftrag aus EinkaufsFuchs kopieren',
        schritt1Text:
            'Der Auftrag enthält Suchregeln, gewünschte Artikel, ausgewählte Märkte und das Rückgabeformat.',
        schritt1TextApp:
            'Der Auftrag enthält Suchregeln, gewünschte Artikel, ausgewählte Märkte und das Rückgabeformat. „An KI-App senden“ öffnet das Teilen-Menü: Dort Claude oder ChatGPT wählen – der Auftrag landet direkt in der App, mit dem Konto, das dort angemeldet ist.',
        schritt2Titel: 'KI-Recherche-Assistent wählen',
        schritt2Text:
            'Füge den Auftrag in einen Assistenten mit Webrecherche ein. Optional kannst du ihn dort als wöchentliche Aufgabe planen.',
        schritt2TextApp:
            'Nutze einen Assistenten mit Webrecherche und sende den Auftrag dort ab. Optional kannst du ihn als wöchentliche Aufgabe planen. Die Links unten öffnen den Browser, nicht die App – dort bist du womöglich mit einem anderen Konto angemeldet.',
        schritt3Titel: 'Treffer zurück zu EinkaufsFuchs',
        schritt3Text:
            'Der Assistent liefert möglichst eine EinkaufsFuchs-Datei. Alternativ kopierst du sein vollständiges Ergebnis und fügst es hier ein.',
        schritt3TextAndroid:
            'Am schnellsten: die fertige Datei in der KI-App teilen und EinkaufsFuchs wählen. Dafür muss EinkaufsFuchs installiert sein. Sonst kopierst du das vollständige Ergebnis oder wählst die Datei hier aus.',
        imBrowserOeffnen: 'Im Browser öffnen',
        anleitungOeffnen: 'Aufgaben einrichten',
        claudeText: 'Cowork kann wiederkehrende Webrecherchen und Dateien bearbeiten.',
        chatgptText: 'Geplante Aufgaben können regelmäßig im Web nach Änderungen suchen.',
        verstanden: 'Verstanden'
    },

    zusammenfuehren: {
        titel: 'Was soll übernommen werden?',
        neu: (n) => (n === 1 ? '1 neuer Artikel' : `${n} neue Artikel`),
        doppelt: (n) => (n === 1 ? '1 Artikel ist schon da' : `${n} Artikel sind schon da`),
        ueberschrieben: (n) =>
            n === 1 ? '1 Artikel bekommt eine andere Menge' : `${n} Artikel bekommen andere Mengen`,
        nichtsNeues: 'Nichts Neues in der Datei.',
        nurNeue: 'Nur die neuen übernehmen',
        allesUebernehmen: 'Alles übernehmen (Mengen überschreiben)',
        uebernommen: (n) => (n === 1 ? '1 Artikel übernommen' : `${n} Artikel übernommen`),
        unbekannteArtikel: (n) =>
            n === 1 ? '1 unbekannter Artikel wird angelegt' : `${n} unbekannte Artikel werden angelegt`
    },

    statistik: {
        titel: 'Was ihr oft kauft',
        erklaerung: 'Gezählt wird beim Abhaken. Die Zahlen bleiben auf diesem Gerät.',
        leer: 'Noch nichts abgehakt.',
        malGekauft: (n) => (n === 1 ? '1×' : `${n}×`),
        seit: (datum) => `zuletzt am ${datum}`
    },

    menge: {
        beschriftung: 'Menge',
        platzhalter: 'z. B. 1 kg',
        notizBeschriftung: 'Notiz',
        notizPlatzhalter: 'z. B. die kleinen',
        wunschBeschriftung: 'Was genau möchtest du kaufen?',
        wunschPlatzhalter: 'z. B. 1 kg · die kleinen',
        fotoHinzufuegen: 'Foto hinzufügen',
        fotoAendern: 'Foto ändern',
        fotoLoeschen: 'Foto entfernen',
        fotoFehler: 'Das Foto konnte nicht lokal gespeichert werden.',
        fertig: 'Fertig',
        gelernte: 'Zuletzt so gekauft',
        gelernteUebernehmen: (text) => `„${text}" übernehmen`
    },

    blatt: {
        oeffnen: (name) => `${name} – Details und Angebote`,
        angeboteTitel: (n) => (n === 1 ? '1 Angebot' : `${n} Angebote`),
        keineAngebote: 'Zurzeit kein Angebot für diesen Artikel.',
        alternative: 'Ähnliches Produkt',
        guenstigster: 'günstigster Grundpreis',
        gueltigBis: (datum) => `gültig bis ${datum}`,
        filialen: (n) => (n === 1 ? '1 Filiale' : `${n} Filialen`),
        beimHaendler: 'Beim Händler ansehen',
        quelleBeschriftung: (haendler) => `Angebot bei ${haendler} ansehen (öffnet extern)`,
        schliessen: 'Schließen'
    },

    allgemein: {
        abbrechen: 'Abbrechen',
        schliessen: 'Schließen',
        rueckgaengig: 'Rückgängig',
        laedt: 'EinkaufsFuchs startet…'
    }
};

const KATALOGE = { de: DE };

/**
 * Text holen. `t('liste.leerTitel')`.
 * Funktionen im Katalog werden mit den übergebenen Argumenten aufgerufen:
 * `t('liste.abgehakt', 'Milch')`.
 */
export function t(pfad, ...werte) {
    const wurzel = KATALOGE[SPRACHE] || DE;
    let wert = wurzel;
    for (const teil of pfad.split('.')) {
        if (wert == null) break;
        wert = wert[teil];
    }
    if (wert == null) return pfad;
    return typeof wert === 'function' ? wert(...werte) : wert;
}

export default DE;
