import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { t } from '../src/texte.js';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const lies = (pfad) => readFileSync(join(wurzel, pfad), 'utf8');

describe('EinkaufsFuchs – Name und „Der Weg“', () => {
    it('verwendet überall sichtbar EinkaufsFuchs statt Foxi', () => {
        const manifest = JSON.parse(lies('manifest.webmanifest'));
        expect(manifest.short_name).toBe('EinkaufsFuchs');
        expect(t('app.name')).toBe('EinkaufsFuchs');
        expect(t('app.kurz')).toBe('EinkaufsFuchs');
        expect(t('mehr.ueberText')).not.toContain('Foxi');
        expect(t('mehr.allesZuruecksetzen')).not.toContain('Foxi');
    });

    it('stellt alle 5 Stationen für „Der Weg“ bereit und bleibt streng CSP-rein', () => {
        for (let i = 1; i <= 5; i++) {
            expect(t(`weg.schritt${i}Titel`)).not.toBe(`weg.schritt${i}Titel`);
            expect(t(`weg.schritt${i}Text`)).not.toBe(`weg.schritt${i}Text`);
        }

        const wegCode = lies('src/ui/weg.js').replace(/\/\*[\s\S]*?\*\//g, '');
        expect(wegCode).not.toContain('innerHTML');
        expect(wegCode).not.toMatch(/\.style\./);

        const sw = lies('sw.js');
        expect(sw).toContain("'src/ui/weg.js'");
        expect(sw).toContain("'src/styles/weg.css'");
    });
});

describe('Einstieg über #weg', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('öffnet den Weg nur bei genau diesem Anker und räumt ihn weg', async () => {
        const replaceState = vi.fn();
        const bereiche = ['liste', 'weg'].map((name) => ({ id: 'bereich-' + name, hidden: name === 'weg' }));
        vi.stubGlobal('window', { history: { replaceState }, matchMedia: () => ({ matches: false }) });
        vi.stubGlobal('document', {
            querySelectorAll: (wahl) => (wahl === '.bereich' ? bereiche : []),
            getElementById: (id) => bereiche.find((b) => b.id === id) || null
        });
        const { wegAusAdresse } = await import('../src/ui/weg.js');
        for (const hash of ['', '#', '#wegweiser', '#l=abc']) {
            expect(wegAusAdresse({ hash, pathname: '/', search: '' })).toBe(false);
        }
        expect(replaceState).not.toHaveBeenCalled();
        expect(wegAusAdresse({ hash: '#weg', pathname: '/', search: '' })).toBe(true);
        expect(replaceState).toHaveBeenCalledWith(null, '', '/');
        expect(bereiche.map((b) => b.hidden)).toEqual([true, false]);
    });
});
