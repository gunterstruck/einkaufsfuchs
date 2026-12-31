import { HAENDLER, sichereAngebotsseite, istOffizielleQuelle } from './angebotsradar.js';
import { t } from './texte.js';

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
        t('filialen.auftragOrt', String(ort).trim()),
        t('filialen.auftragSuche'),
        t('filialen.auftragAuswahl'),
        ...auswahl.map(h => `${h.name}: ${FILIALSUCHE[h.name]}`),
        t('filialen.auftragFormat'),
        JSON.stringify({ typ: 'foxi-maerkte', version: 1, erzeugt: 'ISO-8601-Zeitpunkt', assistent: 'KI-Assistent',
            maerkte: [{ haendler: auswahl[0]?.name || 'REWE', adresse: 'Straße und Hausnummer', plz: '45136', ort: 'Essen',
                marktseite: 'Offizielle HTTPS-Marktseite', angebotsseite: '', status: 'teilweise', grund: 'Einschränkung der Angebotsprüfung', geprueftAm: 'JJJJ-MM-TT' }] }, null, 2)
    ].join('\n\n');
}

const text = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;

/** „45136 Essen" ist Postleitzahl **und** Ort. Wer beides in ein Feld schreibt,
 *  soll die Zahl nicht doppelt in der Adresse wiederfinden. */
export function plzUndOrt(eingabe) {
    const treffer = String(eingabe || '').trim().match(/^((?:\d{5}\s+)*\d{5})(?:\s+(.*))?$/s);
    return treffer
        ? { plz: treffer[1].slice(-5), ort: (treffer[2] || '').trim() }
        : { plz: '', ort: String(eingabe || '').trim() };
}

export function ortszeile(plz, stadt) {
    const teile = plzUndOrt(stadt);
    return [String(plz || '').trim() || teile.plz, teile.ort].filter(Boolean).join(' ');
}

const tag = (datum) => datum.toLocaleDateString('sv-SE');

function filialFehler(m, erzeugt) {
    if (!m || typeof m !== 'object' || !HAENDLER.some(h => h.name === m.haendler)) return 'haendler';
    if (!text(m.adresse, 120) || !/\d/.test(m.adresse) || typeof m.plz !== 'string' || !/^\d{5}$/.test(m.plz) ||
        !text(m.ort, 70) || `${m.adresse.trim()}, ${m.plz} ${m.ort.trim()}`.length > 200) return 'adresse';
    if (!istOffizielleQuelle(m.marktseite, m) || typeof m.angebotsseite !== 'string' ||
        (m.angebotsseite && !istOffizielleQuelle(m.angebotsseite, m))) return 'quelle';
    if (!['vollstaendig', 'teilweise', 'nicht_lesbar'].includes(m.status) || typeof m.grund !== 'string' ||
        m.grund.length > 300 || (m.status !== 'vollstaendig' && !m.grund.trim()) ||
        typeof m.geprueftAm !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(m.geprueftAm) ||
        !Number.isFinite(Date.parse(m.geprueftAm)) || new Date(m.geprueftAm).toISOString().slice(0, 10) !== m.geprueftAm ||
        m.geprueftAm > tag(new Date()) || m.geprueftAm > tag(new Date(erzeugt))) return 'bericht';
    return null;
}

/**
 * Vorschläge des Filialassistenten: die brauchbaren, dazu je aussortiertem
 * Eintrag der Grund. `null` heißt, dass schon der Rahmen nicht stimmt.
 */
export function pruefeFilialergebnis(daten) {
    if (!daten || daten.typ !== 'foxi-maerkte' || daten.version !== 1 ||
        !text(daten.erzeugt, 80) || !Number.isFinite(Date.parse(daten.erzeugt)) ||
        !Array.isArray(daten.maerkte) || daten.maerkte.length > 24) return null;
    const anzahl = new Map(), ids = new Set(), vorschlaege = [], fehler = [];
    for (const m of daten.maerkte) {
        const aussortieren = grund => fehler.push({ grund, name: [m?.haendler, m?.adresse]
            .filter(t => typeof t === 'string' && t.trim()).join(' · ').slice(0, 100) });
        const grund = filialFehler(m, daten.erzeugt);
        if (grund) { aussortieren(grund); continue; }
        const wert = { haendler: m.haendler, adresse: m.adresse.trim(), plz: m.plz, ort: m.ort.trim(),
            markt: `${m.adresse.trim()}, ${m.plz} ${m.ort.trim()}`, marktseite: sichereAngebotsseite(m.marktseite),
            angebotsseite: m.angebotsseite ? sichereAngebotsseite(m.angebotsseite) : '', aktiv: true,
            status: m.status, grund: m.grund, geprueftAm: m.geprueftAm };
        const key = marktSchluessel(wert);
        if (ids.has(key)) continue;
        ids.add(key);
        const n = (anzahl.get(m.haendler) || 0) + 1;
        if (n > 3) { aussortieren('zuviele'); continue; }
        anzahl.set(m.haendler, n);
        vorschlaege.push(wert);
    }
    return { vorschlaege, fehler };
}
