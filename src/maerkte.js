import { HAENDLER, sichereAngebotsseite, istOffizielleQuelle } from './angebotsradar.js';

/** Auf offiziellen Seiten geprüft; Links werden erst durch Antippen geöffnet. */
export const FILIALSUCHE = Object.freeze({
    'ALDI Nord': 'https://www.aldi-nord.de/filialen-und-oeffnungszeiten.html',
    'ALDI Süd': 'https://www.aldi-sued.de/filialen/de-de/Search',
    'Lidl': 'https://www.lidl.de/s/de-DE/filialen/',
    'REWE': 'https://www.rewe.de/marktsuche/',
    'EDEKA': 'https://www.edeka.de/maerkte/suche/',
    'Kaufland': 'https://filiale.kaufland.de/',
    'Netto Marken-Discount': 'https://www.netto-online.de/filialfinder',
    'PENNY': 'https://www.penny.de/marktsuche'
});

export function mapsSuche(haendler, ort) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([haendler, ort].filter(Boolean).join(' ').trim())}`;
}

export function marktSchluessel(markt) {
    return `${markt.haendler}|${markt.markt}`.toLocaleLowerCase('de').replaceAll('ß', 'ss')
        .replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue')
        .replace(/str\.(?=[\s\d,]|$)/g, 'strasse').replace(/[^a-z0-9]/g, '');
}

export function alsFilialauftrag(ort, haendler) {
    const auswahl = HAENDLER.filter(h => haendler.includes(h.name));
    return [
        'FOXI-FILIALASSISTENT',
        `Ort oder PLZ: ${String(ort).trim()}`,
        'Recherchiere jetzt im Internet bis zu drei passende Filialen pro ausgewähltem Händler. Vollständige Straßenadresse mit Hausnummer, PLZ und Ort, offizielle Marktseite und möglichst direkte Angebotsseite ermitteln. Aktuelle Lesbarkeit prüfen, technische Zugriffsbeschränkungen nicht umgehen. Keine Angaben erfinden.',
        'Bei Mehrdeutigkeit Auswahlmöglichkeiten zurückgeben. Keine Filiale eigenmächtig festlegen: Der Mensch wählt erst in Foxi. Nur offizielle HTTPS-Seiten des jeweiligen Händlers verwenden; keine fremden Quellen freischalten.',
        ...auswahl.map(h => `${h.name}: ${FILIALSUCHE[h.name]}`),
        'Erzeuge foxi-maerkte.json und zusätzlich vollständig kopierbares JSON in diesem Format. status ist vollstaendig, teilweise oder nicht_lesbar; Einschränkungen begründen. Unbekannte Angebotsseite leer lassen. Ohne verifizierbare Marktseite keinen Vorschlag erzeugen.',
        JSON.stringify({ typ: 'foxi-maerkte', version: 1, erzeugt: 'ISO-8601-Zeitpunkt', assistent: 'KI-Assistent',
            maerkte: [{ haendler: auswahl[0]?.name || 'REWE', adresse: 'Straße und Hausnummer', plz: '45136', ort: 'Essen',
                marktseite: 'Offizielle HTTPS-Marktseite', angebotsseite: '', status: 'teilweise', grund: 'Einschränkung der Angebotsprüfung', geprueftAm: 'JJJJ-MM-TT' }] }, null, 2)
    ].join('\n\n');
}

const text = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
export function pruefeFilialergebnis(daten) {
    if (!daten || daten.typ !== 'foxi-maerkte' || daten.version !== 1 ||
        !text(daten.erzeugt, 80) || !Number.isFinite(Date.parse(daten.erzeugt)) ||
        (daten.assistent !== undefined && !text(daten.assistent, 80)) ||
        !Array.isArray(daten.maerkte) || daten.maerkte.length > 24) return null;
    const anzahl = new Map(), ids = new Set(), ergebnis = [];
    for (const m of daten.maerkte) {
        if (!m || !HAENDLER.some(h => h.name === m.haendler) || !text(m.adresse, 120) || !/\d/.test(m.adresse) ||
            typeof m.plz !== 'string' || !/^\d{5}$/.test(m.plz) || !text(m.ort, 70) ||
            !istOffizielleQuelle(m.marktseite, m) || typeof m.angebotsseite !== 'string' ||
            (m.angebotsseite && !istOffizielleQuelle(m.angebotsseite, m)) || m.marktseite.length > 500 || m.angebotsseite.length > 500 ||
            !['vollstaendig', 'teilweise', 'nicht_lesbar'].includes(m.status) || typeof m.grund !== 'string' ||
            m.grund.length > 300 || (m.status !== 'vollstaendig' && !m.grund.trim()) ||
            typeof m.geprueftAm !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(m.geprueftAm) ||
            !Number.isFinite(Date.parse(m.geprueftAm)) || new Date(m.geprueftAm).toISOString().slice(0, 10) !== m.geprueftAm ||
            m.geprueftAm > new Date().toLocaleDateString('sv-SE') || m.geprueftAm > daten.erzeugt.slice(0, 10)) return null;
        const wert = { haendler: m.haendler, adresse: m.adresse.trim(), plz: m.plz, ort: m.ort.trim(),
            markt: `${m.adresse.trim()}, ${m.plz} ${m.ort.trim()}`, marktseite: sichereAngebotsseite(m.marktseite),
            angebotsseite: m.angebotsseite ? sichereAngebotsseite(m.angebotsseite) : '', aktiv: true,
            status: m.status, grund: m.grund, geprueftAm: m.geprueftAm };
        if (wert.markt.length > 200) return null;
        const key = marktSchluessel(wert);
        if (ids.has(key)) continue;
        ids.add(key);
        const n = (anzahl.get(m.haendler) || 0) + 1;
        if (n > 3) return null;
        anzahl.set(m.haendler, n);
        ergebnis.push(wert);
    }
    return ergebnis;
}
