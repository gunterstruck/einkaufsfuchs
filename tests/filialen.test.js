import { describe, expect, it } from 'vitest';
import { FILIALSUCHE, mapsSuche, alsFilialauftrag, pruefeFilialergebnis, marktSchluessel } from '../src/maerkte.js';
const m = (werte = {}) => ({ haendler: 'REWE', adresse: 'Beispielstraße 1', plz: '45136', ort: 'Essen',
    marktseite: 'https://www.rewe.de/marktseite/essen/', angebotsseite: 'https://www.rewe.de/angebote/',
    status: 'teilweise', grund: 'Ein Prospekt fehlt', geprueftAm: '2026-12-30', ...werte });
const daten = maerkte => ({ typ: 'foxi-maerkte', version: 1, erzeugt: '2026-12-30T12:00:00Z', maerkte });
describe('Filialassistent 0.19', () => {
    it('bietet acht offizielle Suchen und einen korrekt kodierten Maps-Link', () => {
        expect(Object.keys(FILIALSUCHE)).toHaveLength(8);
        expect(mapsSuche('REWE', '45136 Essen')).toBe('https://www.google.com/maps/search/?api=1&query=REWE%2045136%20Essen');
    });
    it('exportiert nur Suchort und ausgewählte Händler', () => {
        const auftrag = alsFilialauftrag('45136 Essen', ['REWE']);
        expect(auftrag).toContain(FILIALSUCHE.REWE);
        expect(auftrag).not.toContain('ALDI');
        expect(auftrag).toContain('Keine Filiale eigenmächtig festlegen');
        expect(auftrag).toContain('foxi-maerkte.json');
    });
    it('übernimmt nur definierte Felder und fasst Dubletten zusammen', () => {
        const { vorschlaege: result, fehler } = pruefeFilialergebnis(daten([m({ erlaubteHosts: ['evil.test'] }), m()]));
        expect(fehler).toEqual([]);
        expect(result).toHaveLength(1);
        expect(result[0].markt).toBe('Beispielstraße 1, 45136 Essen');
        expect(result[0]).not.toHaveProperty('erlaubteHosts');
        expect(marktSchluessel({ haendler: 'REWE', markt: 'Beispielstr. 1, 45136 Essen' })).toBe(marktSchluessel(result[0]));
    });
    it('lehnt fremde Hosts, andere Händler, mangelhafte Adressen und erfundene Daten ab', () => {
        for (const werte of [{ marktseite: 'https://rewe.de.evil.test/' }, { marktseite: 'https://www.lidl.de/' },
            { angebotsseite: 'https://evil.test/' }, { haendler: 'Unbekannt' }, { plz: '4513' },
            { adresse: 'Irgendwo' }, { geprueftAm: '2026-02-30' }, { geprueftAm: '2099-01-01' },
            { marktseite: 'javascript:alert(1)' }, { grund: '' }, { status: 'ungeprueft' }]) {
            const { vorschlaege, fehler } = pruefeFilialergebnis(daten([m(werte)]));
            expect(vorschlaege).toEqual([]);
            expect(fehler).toHaveLength(1);
        }
    });
    it('begrenzt Vorschläge je Händler auf drei', () => {
        const { vorschlaege, fehler } = pruefeFilialergebnis(daten([1, 2, 3, 4].map(n => m({ adresse: `Weg ${n}` }))));
        expect(vorschlaege).toHaveLength(3);
        expect(fehler).toEqual([{ name: 'REWE · Weg 4', grund: 'zuviele' }]);
    });
});
