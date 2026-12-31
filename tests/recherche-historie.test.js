import { beforeEach, describe, expect, it, vi } from 'vitest';
import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { profilStand, rechercheHistorieFortschreiben, rechercheBilanz } from '../src/recherche.js';
import { marktRechercheStatus } from '../src/angebotsradar.js';
import * as z from '../src/zustand.js';
import * as db from '../src/db.js';
import { persoenlichesRechercheprofil, rechercheAuftragVeraltet } from '../src/ui/angebote.js';
import { pruefeSicherung } from '../src/sicherung.js';

const markt = { id: 'm', haendler: 'REWE', markt: 'Weg 1, 45136 Essen', angebotsseite: 'https://www.rewe.de/angebote/', aktiv: true };
const daten = (tag, status = 'vollstaendig', assistent = 'ChatGPT') => ({ typ: 'foxi-angebote', version: 3,
    profilId: 'foxi-persoenlich', demo: false, erzeugt: `2026-12-${String(tag).padStart(2, '0')}T12:00:00Z`, assistent, angebote: [],
    marktPruefungen: [{ marktId: 'm', haendler: 'REWE', status, geprueftAm: `2026-12-${String(tag).padStart(2, '0')}`,
        grund: status === 'vollstaendig' ? '' : 'Prospekt nicht lesbar', quelle: 'https://www.rewe.de/angebote/' }] });

describe('Rechercheerfahrungen 0.20', () => {
    it('behält die jüngsten acht, zählt teilweise getrennt und ignoriert Wiederholungen', () => {
        let historie = [];
        for (let tag = 1; tag <= 10; tag++) historie = rechercheHistorieFortschreiben(historie, daten(tag, tag % 2 ? 'teilweise' : 'vollstaendig'), [markt]).historie;
        expect(historie).toHaveLength(8);
        expect(historie[0].geprueftAm).toBe('2026-12-03');
        expect(rechercheBilanz(historie, markt)).toEqual({ gesamt: 8, erfolgreich: 4, teilweise: 4 });
        expect(rechercheHistorieFortschreiben(historie, daten(10), [markt]).historie).toHaveLength(8);
        const mitAlt = rechercheHistorieFortschreiben(historie, daten(1), [markt]).historie;
        expect(mitAlt.map(p => p.geprueftAm)).toEqual(historie.map(p => p.geprueftAm));
    });
    it('meldet Wiedererfolg einmalig und übernimmt keine Demoerfahrung', () => {
        const alt = rechercheHistorieFortschreiben([], daten(10, 'nicht_lesbar'), [markt]).historie;
        const neu = rechercheHistorieFortschreiben(alt, daten(11), [markt]);
        expect(neu.wiederLesbar).toEqual([markt]);
        expect(rechercheHistorieFortschreiben(neu.historie, daten(11), [markt]).wiederLesbar).toEqual([]);
        expect(rechercheHistorieFortschreiben(alt, { ...daten(11), demo: true }, [markt]).historie).toEqual(alt);
    });
    it('vermischt Filialadressen nicht und zeigt die tatsächlich letzte Prüfung', () => {
        const historie = rechercheHistorieFortschreiben([], daten(20), [markt]).historie;
        const heute = new Date('2026-12-21T12:00:00Z');
        expect(marktRechercheStatus(markt, daten(18), heute, [markt], historie).geprueftAm).toBe('2026-12-20');
        const verschoben = { ...markt, markt: 'Anderer Weg 2, Essen' };
        expect(rechercheBilanz(historie, verschoben).gesamt).toBe(0);
        expect(marktRechercheStatus(verschoben, null, heute, [verschoben], historie).status).toBe('ungeprueft');
    });
    it('vergleicht Ort und Märkte, nicht Artikel, Zeit und Kaufgewichte', () => {
        const profil = { region: 'Essen', maerkte: [markt], artikel: [{ id: 'a', name: 'Milch', wunsch: '2 l' }, { id: 'b', name: 'Brot' }] };
        const stand = profilStand(profil);
        expect(profilStand({ ...profil, erzeugt: 'morgen', artikel: [...profil.artikel].reverse().map(a => ({ ...a, gewicht: 3 })) })).toBe(stand);
        expect(profilStand({ ...profil, region: 'Berlin' })).not.toBe(stand);
        expect(profilStand({ ...profil, artikel: [] })).toBe(stand);
        expect(profilStand({ ...profil, maerkte: [{ ...markt, angebotsseite: 'https://www.rewe.de/marktseite/' }] })).not.toBe(stand);
    });
});

beforeEach(async () => {
    await z.allesZuruecksetzen();
    vi.stubGlobal('fetch', vi.fn(async url => ({ json: async () => JSON.parse(readFileSync(new URL('../' + url.replace('./', ''), import.meta.url), 'utf8')) })));
});

describe('Erhaltung lokaler Daten und Einstellungen', () => {
    it('hält Recherchehistorie und neue Felder in einer wiederherstellbaren Vollsicherung', async () => {
        await z.starte();
        await z.marktSpeichern({ ...markt, adresse: 'Weg 1', plz: '45136', ort: 'Essen', marktseite: 'https://www.rewe.de/marktseite/' });
        await z.angebotsergebnisSetzen(daten(20));
        await z.einstellungSpeichern('rechercheAuchHaeufig', false);
        await z.einstellungSpeichern('rechercheAuftragStand', persoenlichesRechercheprofil().profilStand);
        const sicherung = await db.sicherungLesen();
        expect(pruefeSicherung(sicherung)).toBe(true);
        await z.listeLeeren();
        await db.sicherungErsetzen(sicherung.daten);
        expect((await db.hole(db.SPEICHER.EINSTELLUNGEN, 'rechercheHistorie')).wert).toHaveLength(1);
        const historie = sicherung.daten.einstellungen.find(e => e.schluessel === 'rechercheHistorie');
        historie.wert = Array.from({ length: 9 }, () => historie.wert[0]);
        expect(pruefeSicherung(sicherung)).toBe(false);
    });
    it('speichert die Artikelwahl; Liste und Wünsche veralten den Auftrag nicht, der Ort schon', async () => {
        await z.starte(); await z.marktSpeichern(markt);
        await z.aufListeSetzen('milch');
        await z.produktwunschSetzen('butter', '250 g');
        expect(persoenlichesRechercheprofil().artikel.some(a => a.id === 'butter')).toBe(true);
        await z.einstellungSpeichern('rechercheAuchHaeufig', false);
        expect(persoenlichesRechercheprofil().artikel.map(a => a.id)).toEqual(['milch']);
        await z.einstellungSpeichern('rechercheAuftragStand', persoenlichesRechercheprofil().profilStand);
        expect(rechercheAuftragVeraltet()).toBe(false);
        await z.produktwunschSetzen('milch', '2 Liter');
        await z.aufListeSetzen('eier');
        await z.abhaken('milch');
        expect(rechercheAuftragVeraltet()).toBe(false);
        await z.ortSetzen('45127 Essen');
        expect(rechercheAuftragVeraltet()).toBe(true);
        await z.starte();
        expect(z.zustand.einstellungen.rechercheAuchHaeufig).toBe(false);
        expect(z.zustand.artikel.get('milch').standardWunsch).toBe('2 Liter');
    });
    it('bewahrt bestehende Märkte beim Bearbeiten und verhindert doppelte Filialen', async () => {
        await z.starte(); await z.marktSpeichern(markt);
        expect(await z.marktSpeichern({ ...markt, id: undefined })).toBe(null);
        await z.marktSpeichern({ ...markt, marktseite: 'https://www.rewe.de/marktseite/' });
        expect(z.maerkte()).toHaveLength(1);
        expect(z.maerkte()[0].id).toBe('m');
        expect(await z.marktSpeichern({ ...markt, plz: 'bad' })).toBe(null);
    });
});
