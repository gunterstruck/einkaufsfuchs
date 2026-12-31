/** Die Fehler aus der Durchsicht von 0.20.0 – jeder zuerst nachgestellt, dann behoben. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import * as z from '../src/zustand.js';
import * as db from '../src/db.js';
import { angeboteFuerArtikel, angebotStatus, bereinigeAngebotsergebnis, gleicheFiliale, marktRechercheStatus,
    pruefeAngebotsergebnis, rechercheUebersicht } from '../src/angebotsradar.js';
import { gleicherProfilStand, profilStand } from '../src/recherche.js';
import { ortszeile, plzUndOrt, pruefeFilialergebnis } from '../src/maerkte.js';
import { pruefeSicherung, sicherungAufraeumen } from '../src/sicherung.js';

const HEUTE = new Date('2026-12-31T12:00:00');
const rewe = { id: 'r', haendler: 'REWE', markt: 'Weg 1, 45136 Essen', angebotsseite: 'https://www.rewe.de/angebote/', aktiv: true };
const bio = { id: 'b', haendler: 'Sonstiger Laden', markt: 'Bioladen Grün, Hauptstraße 2, Essen', angebotsseite: 'https://bio.example/angebote', aktiv: true };
const angebot = (werte = {}) => ({ artikelId: 'milch', artikelName: 'Milch', haendler: 'REWE', markt: rewe.markt, produkt: 'Frische Milch', preis: 0.99,
    waehrung: 'EUR', menge: '1 l', grundpreis: '0,99 €/l', gueltigVon: '2026-12-28', gueltigBis: '2027-01-02', treffer: 'genau', hinweis: '',
    quelle: 'https://www.rewe.de/angebote/', ...werte });
const vomBioladen = angebot({ haendler: bio.haendler, markt: bio.markt, quelle: bio.angebotsseite, preis: 1.49 });
const ergebnis = (angebote, werte = {}) => ({ typ: 'foxi-angebote', version: 3, profilId: 'foxi-persoenlich', demo: false,
    erzeugt: '2026-12-30T12:00:00Z', angebote, ...werte });
const milch = (daten, maerkte) => angeboteFuerArtikel(daten, 'milch', HEUTE, maerkte);

beforeEach(async () => {
    await z.allesZuruecksetzen();
    vi.stubGlobal('fetch', vi.fn(async url => ({ json: async () => JSON.parse(readFileSync(new URL('../' + url.replace('./', ''), import.meta.url), 'utf8')) })));
});

describe('Eigene Läden und die Vollsicherung', () => {
    it('löschen oder umziehen nimmt nur die eigenen Angebote mit', () => {
        const daten = ergebnis([angebot(), vomBioladen]);
        expect(milch(daten, [rewe, bio])).toHaveLength(2);
        expect(milch(daten, [rewe]).map(a => a.haendler)).toEqual(['REWE']);
        expect(milch(daten, [rewe, { ...bio, markt: 'Bioladen Grün, Hauptstraße 3, Essen' }]).map(a => a.haendler)).toEqual(['REWE']);
        expect(milch(daten, [rewe, { ...bio, angebotsseite: 'https://andere.example/' }]).map(a => a.haendler)).toEqual(['REWE']);
        expect(angebotStatus(daten, HEUTE, [rewe]).angebote).toBe(1);
    });
    it('eine Sicherung bleibt nach dem Löschen wiederherstellbar – auch eine aus 0.20.0', async () => {
        await z.starte();
        await z.marktSpeichern(rewe); await z.marktSpeichern(bio);
        await z.angebotsergebnisSetzen(ergebnis([angebot(), vomBioladen], { marktPruefungen: [{ marktId: 'b', haendler: bio.haendler,
            status: 'vollstaendig', geprueftAm: '2026-12-30', grund: '', quelle: bio.angebotsseite }] }));
        await z.marktLoeschen('b');
        const alt = await db.sicherungLesen();
        expect(pruefeSicherung(alt)).toBe(false);
        const neu = sicherungAufraeumen(alt);
        expect(pruefeSicherung(neu)).toBe(true);
        const wert = neu.daten.einstellungen.find(e => e.schluessel === 'angebotsergebnis').wert;
        expect(wert.angebote).toEqual([angebot()]);
        expect(neu.daten.artikel).toEqual(alt.daten.artikel);
    });
    it('ein kaputtes Angebotsergebnis kostet nicht die Kaufhistorie, eine kaputte Sicherung fällt weiter durch', async () => {
        await z.starte(); await z.marktSpeichern(rewe); await z.angebotsergebnisSetzen(ergebnis([]));
        const sicherung = await db.sicherungLesen();
        sicherung.daten.einstellungen.find(e => e.schluessel === 'angebotsergebnis').wert = { typ: 'fremd' };
        expect(pruefeSicherung(sicherungAufraeumen(sicherung))).toBe(true);
        sicherung.daten.artikel[0].zaehler = -1;
        expect(pruefeSicherung(sicherungAufraeumen(sicherung))).toBe(false);
        for (const unsinn of [null, 1, {}, { daten: null }, { daten: { einstellungen: [null] } }]) expect(pruefeSicherung(sicherungAufraeumen(unsinn))).toBe(false);
    });
    it('überlange eigene Namen machen die Sicherung nicht ungültig', async () => {
        await z.starte(); await z.artikelAnlegen('x'.repeat(400), 'sonstiges'); await z.rezeptAnlegen('y'.repeat(400), ['milch']);
        expect(pruefeSicherung(await db.sicherungLesen())).toBe(true);
    });
});

describe('Profilstand', () => {
    const profil = { region: '45136 Essen', maerkte: [rewe], artikel: [{ id: 'milch', name: 'Milch' }] };
    const markt = ['r', 'REWE', rewe.markt, '', rewe.angebotsseite];
    it('erkennt Aufträge aus 0.20.0 am Kern wieder', () => {
        const alt = JSON.stringify(['foxi-recherche-1', '45136 Essen', true, [markt], [['brot', 'Brot', '']]]);
        expect(gleicherProfilStand(alt, profilStand(profil))).toBe(true);
        expect(gleicherProfilStand(alt, profilStand({ ...profil, region: 'Bochum' }))).toBe(false);
        expect(gleicherProfilStand(alt, profilStand({ ...profil, maerkte: [rewe, bio] }))).toBe(false);
    });
    it('verträgt eingestreute Leerzeichen, aber keinen Unsinn', () => {
        expect(gleicherProfilStand(JSON.stringify(JSON.parse(profilStand(profil)), null, 1), profilStand(profil))).toBe(true);
        for (const unsinn of ['', 'kaputt', 'null', '[]', '["foxi-recherche-9"]']) expect(gleicherProfilStand(unsinn, profilStand(profil))).toBe(false);
    });
});

describe('Ein Fehler reißt nicht alles mit', () => {
    it('behält brauchbare Angebote und nennt je Fehler den Grund', () => {
        const schlecht = [[{ grundpreis: '' }, 'grundpreis'], [{ grundpreis: '1 l = 0,99 €' }, 'grundpreis'], [{ preis: '0,99' }, 'preis'],
            [{ waehrung: 'USD' }, 'preis'], [{ gueltigBis: '2026-12-01' }, 'zeitraum'], [{ quelle: 'https://rewe.de.evil.test/' }, 'quelle'],
            [{ quelle: 'https://www.lidl.de/' }, 'quelle'], [{ quelle: 'javascript:alert(1)' }, 'quelle'], [{ produkt: '' }, 'angaben']];
        const { daten, fehler } = bereinigeAngebotsergebnis(ergebnis([angebot(), ...schlecht.map(([w]) => angebot(w)), null]), [rewe]);
        expect(daten.angebote).toEqual([angebot()]);
        expect(fehler.map(f => f.grund)).toEqual([...schlecht.map(([, grund]) => grund), 'angaben']);
        expect(fehler[0].name).toBe('Milch · REWE');
        expect(pruefeAngebotsergebnis(daten, [rewe]).gueltig).toBe(true);
    });
    it('lässt Beiwerk weg und verlangt trotzdem den Rahmen', () => {
        const bericht = { marktId: 'r', haendler: 'REWE', status: 'vollstaendig', geprueftAm: '2026-12-30', grund: '', quelle: rewe.angebotsseite };
        const { daten, fehler } = bereinigeAngebotsergebnis(ergebnis([angebot({ hinweis: undefined })], { assistent: null, profilStand: 7,
            nichtGelesen: 'nichts', marktPruefungen: [bericht, bericht, { ...bericht, marktId: 'x', status: 'super' }] }), [rewe]);
        expect(daten.angebote[0].hinweis).toBe('');
        expect(daten.marktPruefungen).toEqual([bericht]);
        expect(fehler.map(f => f.grund)).toEqual(['bericht', 'bericht']);
        expect(pruefeAngebotsergebnis(daten, [rewe]).gueltig).toBe(true);
        for (const [werte, grund] of [[{ typ: 'x' }, 'fremd'], [{ version: 9 }, 'zuNeu'], [{ demo: undefined }, 'kaputt'], [{ angebote: {} }, 'kaputt']]) {
            expect(bereinigeAngebotsergebnis(ergebnis([], werte), [rewe])).toEqual({ daten: null, grund, fehler: [] });
        }
    });
    it('gilt auch für Filialvorschläge', () => {
        const m = { haendler: 'REWE', adresse: 'Weg 1', plz: '45136', ort: 'Essen', marktseite: 'https://www.rewe.de/x', angebotsseite: '',
            status: 'vollstaendig', grund: '', geprueftAm: '2026-12-30' };
        const daten = maerkte => ({ typ: 'foxi-maerkte', version: 1, erzeugt: '2026-12-30T12:00:00Z', assistent: null, maerkte });
        const { vorschlaege, fehler } = pruefeFilialergebnis(daten([m, { ...m, adresse: 'Am Markt' }, null]));
        expect(vorschlaege).toHaveLength(1);
        expect(fehler.map(f => f.grund)).toEqual(['adresse', 'haendler']);
        expect(pruefeFilialergebnis({ ...daten([m]), typ: 'foxi-angebote' })).toBe(null);
    });
});

describe('Filialen und Adressen', () => {
    it('trennt PLZ und Ort und schreibt die PLZ nie doppelt', () => {
        expect(plzUndOrt('45136 Essen')).toEqual({ plz: '45136', ort: 'Essen' });
        expect(plzUndOrt('45136 45136 Essen')).toEqual({ plz: '45136', ort: 'Essen' });
        expect(plzUndOrt('45136')).toEqual({ plz: '45136', ort: '' });
        expect(plzUndOrt('Mülheim an der Ruhr')).toEqual({ plz: '', ort: 'Mülheim an der Ruhr' });
        expect(ortszeile('45136', '45136 Essen')).toBe('45136 Essen');
        expect(ortszeile('', '45136 Essen')).toBe('45136 Essen');
        expect(ortszeile('45136', '')).toBe('45136');
    });
    it('eine nachgetragene PLZ bleibt dieselbe Filiale, ein anderer Ort nie', () => {
        expect(gleicheFiliale('Weg 1, Essen', 'Weg 1, 45136 Essen')).toBe(true);
        expect(gleicheFiliale('Weg 1, 45136 45136 Essen', 'Weg 1, 45136 Essen')).toBe(true);
        expect(gleicheFiliale('Weg 1, 45127 Essen', 'Weg 1, 45136 Essen')).toBe(false);
        expect(gleicheFiliale('Weg 1, Bochum', 'Weg 1, Essen')).toBe(false);
        expect(gleicheFiliale('Weg 1, Essen', 'Weg 11, Essen')).toBe(false);
        const daten = ergebnis([angebot({ markt: 'Weg 1, Essen' })]);
        expect(milch(daten, [rewe])[0].maerkte).toEqual([rewe.markt]);
        expect(marktRechercheStatus(rewe, daten, HEUTE, [rewe]).angebote).toBe(1);
        expect(milch(daten, [{ ...rewe, markt: 'Weg 1, Bochum' }])).toEqual([]);
    });
    it('abgewählte und gelöschte Märkte schicken niemanden mehr los', () => {
        const daten = ergebnis([angebot()]), aus = [{ ...rewe, aktiv: false }];
        expect(milch(daten, aus)).toEqual([]);
        expect(milch(daten, [])).toEqual([]);
        expect(rechercheUebersicht(daten, aus, HEUTE).angebote).toBe(0);
        expect(milch(daten, [rewe])).toHaveLength(1);
    });
});
