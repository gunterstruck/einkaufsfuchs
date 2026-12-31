import { describe, expect, it } from 'vitest';
import { pruefeAngebotsergebnis, marktRechercheStatus, rechercheUebersicht, leseRechercheJson,
    alsAngebotsauftrag, persoenlichesAngebotsprofil } from '../src/angebotsradar.js';

export const maerkte = [
    { id: 'rewe-1', haendler: 'REWE', markt: 'Weg 1, Essen', aktiv: true, angebotsseite: 'https://www.rewe.de/angebote/' },
    { id: 'rewe-2', haendler: 'REWE', markt: 'Weg 2, Essen', aktiv: true, angebotsseite: 'https://www.rewe.de/angebote/' }
];
export const bericht = (werte = {}) => ({ marktId: 'rewe-1', haendler: 'REWE', status: 'vollstaendig',
    geprueftAm: '2026-12-30', grund: '', quelle: 'https://www.rewe.de/angebote/', ...werte });
export const ergebnis = (werte = {}) => ({ typ: 'foxi-angebote', version: 3, profilId: 'foxi-persoenlich', demo: false,
    erzeugt: '2026-12-30T12:00:00Z', assistent: 'ChatGPT', marktPruefungen: [bericht()], angebote: [], ...werte });

describe('Transparenter Angebotscheck 0.18', () => {
    it('unterscheidet null Treffer von fehlender Prüfung; nach sieben Tagen veraltet', () => {
        const heute = new Date('2026-12-31T12:00:00Z');
        const u = rechercheUebersicht(ergebnis(), maerkte, heute);
        expect(u.vollstaendig).toBe(1);
        expect(u.angebote).toBe(0);
        expect(u.filialen[1].status).toBe('ungeprueft');
        expect(marktRechercheStatus(maerkte[0], ergebnis(), new Date('2027-01-06T12:00:00Z'), maerkte).status).toBe('vollstaendig');
        expect(marktRechercheStatus(maerkte[0], ergebnis(), new Date('2027-01-07T12:00:00Z'), maerkte).status).toBe('veraltet');
    });
    it('behält v1/v2 bei, deutet Angebote aber nicht als vollständige Prüfung', () => {
        for (const version of [1, 2]) {
            const daten = ergebnis({ version, marktPruefungen: undefined });
            expect(pruefeAngebotsergebnis(daten, maerkte).gueltig).toBe(true);
            expect(marktRechercheStatus(maerkte[0], daten, new Date('2026-12-31'), maerkte).status).toBe('ungeprueft');
        }
    });
    it('weist doppelte Berichte, unmögliche/future Daten, fremde Händlerquellen und fehlende Gründe ab', () => {
        for (const marktPruefungen of [
            [bericht(), bericht()], [bericht({ geprueftAm: '2026-02-30' })],
            [bericht({ geprueftAm: '2099-01-01' })], [bericht({ quelle: 'https://rewe.de.evil.test/' })],
            [bericht({ quelle: 'https://www.lidl.de/' })], [bericht({ status: 'teilweise' })],
            [bericht({ quelle: 'javascript:alert(1)' })]
        ]) expect(pruefeAngebotsergebnis(ergebnis({ marktPruefungen }), maerkte).gueltig).toBe(false);
    });
    it('unlesbare Filiale darf ohne erreichbare Quelle gemeldet werden', () => {
        expect(pruefeAngebotsergebnis(ergebnis({ marktPruefungen: [bericht({ status: 'nicht_lesbar', grund: 'Sicherheitsabfrage', quelle: '' })] }), maerkte).gueltig).toBe(true);
    });
    it('liest reines JSON, BOM und genau einen Markdown-Codeblock', () => {
        expect(leseRechercheJson('\uFEFF{}')).toEqual({});
        expect(leseRechercheJson('Ergebnis:\n```json\n{"version":3}\n```\nFertig.')).toEqual({ version: 3 });
        expect(() => leseRechercheJson('```json\n{}\n```\n```json\n{}\n```')).toThrow();
        expect(() => leseRechercheJson('x'.repeat(262145))).toThrow();
    });
    it('fordert erneute Recherche aller Märkte, Prüfberichte und kopierbares JSON', () => {
        const auftrag = alsAngebotsauftrag(persoenlichesAngebotsprofil({ maerkte }));
        for (const text of ['aktuelle Internetrecherche', 'Sämtliche aktivierten Filialen erneut prüfen',
            'Keine technischen Zugriffsbeschränkungen umgehen', 'marktPruefungen', 'vollständig kopierbares JSON']) expect(auftrag).toContain(text);
    });
});
