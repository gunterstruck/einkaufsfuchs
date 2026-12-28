import { describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import DE from '../src/texte.js';
import { istFilm } from '../src/film/modus.js';
import { FilmEnde, FilmUhr } from '../src/film/uhr.js';
import { BEISPIEL_LISTE, BEISPIEL_OFT, SZENEN_FOLGE } from '../src/film/film.js';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const lies = (pfad) => readFileSync(join(wurzel, pfad), 'utf8').replace(/\r\n/g, '\n');

describe('Kurzfilm: Daten', () => {
    it('erkennt den Film nur an seiner Adresse', () => {
        expect(istFilm({ search: '?film=1' })).toBe(true);
        expect(istFilm({ search: '' })).toBe(false);
        expect(istFilm(undefined)).toBe(false);
    });

    it('öffnet, beschreibt und löscht die echte Datenbank nie', async () => {
        const indexedDB = { open: vi.fn(), deleteDatabase: vi.fn() };
        vi.stubGlobal('indexedDB', indexedDB);
        vi.stubGlobal('location', { search: '?film=1' });
        vi.resetModules();
        const db = await import('../src/db.js');

        const milch = { artikelId: 'milch', erledigt: false };
        await db.lege(db.SPEICHER.LISTE, milch);
        milch.erledigt = true;
        expect(await db.alle(db.SPEICHER.LISTE)).toEqual([{ artikelId: 'milch', erledigt: false }]);
        await db.atomar({ [db.SPEICHER.EINSTELLUNGEN]: [{ schluessel: 'modus', wert: 'basis' }] }, { [db.SPEICHER.LISTE]: ['milch'] });
        expect((await db.hole(db.SPEICHER.EINSTELLUNGEN, 'modus')).wert).toBe('basis');
        expect(await db.alle(db.SPEICHER.LISTE)).toEqual([]);
        await expect(db.oeffne()).rejects.toThrow();
        await expect(db.sicherungLesen()).rejects.toThrow();
        await expect(db.loescheDatenbank()).rejects.toThrow();

        expect(indexedDB.open).not.toHaveBeenCalled();
        expect(indexedDB.deleteDatabase).not.toHaveBeenCalled();
        vi.unstubAllGlobals();
        vi.resetModules();
    });

    it('verwendet nur Artikel, die es im Katalog gibt', () => {
        const ids = new Set(JSON.parse(lies('src/daten/katalog.json')).artikel.map((a) => a.id));
        for (const id of [...BEISPIEL_LISTE, ...BEISPIEL_OFT, 'aepfel', 'bananen', 'milch']) expect(ids.has(id), id).toBe(true);
    });
});

describe('Kurzfilm: Text und Stimme', () => {
    it('hat zu jeder Szene genau einen Satz', () => {
        expect(SZENEN_FOLGE).toEqual(Object.keys(DE.film.saetze));
    });

    it('hat zu jedem Satz die passende Aufnahme, auch ohne Netz', () => {
        expect(JSON.parse(lies('audio/film/aufnahmen.json'))).toEqual(DE.film.saetze);
        const worker = lies('sw.js');
        for (const name of ['bereit', ...SZENEN_FOLGE]) {
            expect(existsSync(join(wurzel, `audio/film/${name}.mp3`)), name).toBe(true);
            expect(worker).toContain(`'audio/film/${name}.mp3'`);
        }
        expect(readdirSync(join(wurzel, 'audio/film')).length).toBe(SZENEN_FOLGE.length + 2);
    });

    it('kommt ohne Inline-CSS und innerHTML aus', () => {
        for (const datei of readdirSync(join(wurzel, 'src/film'))) {
            expect(lies(`src/film/${datei}`)).not.toMatch(/\.style\.|innerHTML/);
            expect(lies('sw.js')).toContain(`'src/film/${datei}'`);
        }
    });
});

describe('Kurzfilm: Uhr', () => {
    it('steht still, solange er angehalten ist, und endet beim Beenden sofort', async () => {
        vi.useFakeTimers();
        const uhr = new FilmUhr();
        let fertig = false;
        const warten = uhr.warte(1000).then(() => { fertig = true; });
        await vi.advanceTimersByTimeAsync(500);
        uhr.anhalten();
        await vi.advanceTimersByTimeAsync(5000);
        expect(fertig).toBe(false);
        uhr.weiter();
        await vi.advanceTimersByTimeAsync(700);
        await warten;
        expect(fertig).toBe(true);

        const abbruch = expect(uhr.warte(60000)).rejects.toBeInstanceOf(FilmEnde);
        uhr.beenden();
        await vi.advanceTimersByTimeAsync(100);
        await abbruch;
        vi.useRealTimers();
    });
});
