import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { EINGANG, EINGANG_ANKER, eingangAbholen, leseGeteiltes } from '../src/eingang.js';

const lies = pfad => readFileSync(new URL(`../${pfad}`, import.meta.url), 'utf8');
const json = '{"typ":"foxi-angebote","angebote":[]}';

describe('Geteiltes lesen', () => {
    it('findet das Ergebnis in Datei, Codeblock und Fließtext', () => {
        for (const text of [json, `\uFEFF${json}\n`, `Hier:\n\`\`\`json\n${json}\n\`\`\`\nGuten Einkauf!`, `Hier ist dein Ergebnis: ${json} Viel Spaß!`]) {
            expect(leseGeteiltes([text])?.typ).toBe('foxi-angebote');
        }
    });
    it('zieht die Datei dem Begleittext vor und überspringt Unlesbares', () => {
        expect(leseGeteiltes([json, '{"typ":"anderes"}']).typ).toBe('foxi-angebote');
        expect(leseGeteiltes(['kaputt {', json]).typ).toBe('foxi-angebote');
    });
    it('liefert bei allem anderen null', () => {
        for (const texte of [null, undefined, {}, [], [null, 3, ''], ['Hallo'], ['[1,2]'], ['} {'], ['3'], [`{"a":"${'x'.repeat(300 * 1024)}"}`]]) {
            expect(leseGeteiltes(texte)).toBe(null);
        }
    });
});

describe('Eingang', () => {
    const speicher = inhalt => {
        const geloescht = [];
        return { geloescht, open: async () => ({ match: async () => inhalt === null ? undefined : new Response(inhalt) }), delete: async name => geloescht.push(name) };
    };
    it('wird beim Abholen geleert, auch wenn nichts Brauchbares darin liegt', async () => {
        const voll = speicher(JSON.stringify([json]));
        expect(await eingangAbholen(voll)).toEqual([json]);
        expect(voll.geloescht).toEqual([EINGANG]);
        expect(await eingangAbholen(speicher(null))).toEqual([]);
        expect(await eingangAbholen(speicher('{}'))).toEqual([]);
    });
    it('verträgt Browser ohne Zwischenspeicher', async () => {
        expect(await eingangAbholen(undefined)).toEqual([]);
    });
    it('Manifest, Service Worker und App sprechen dieselbe Sprache', () => {
        const ziel = JSON.parse(lies('manifest.webmanifest')).share_target;
        const worker = lies('sw.js');
        expect(ziel).toMatchObject({ action: './teilen', method: 'POST', enctype: 'multipart/form-data' });
        expect(worker).toContain("new URL('teilen', self.registration.scope)");
        for (const name of [ziel.params.files[0].name, ziel.params.text]) expect(worker).toContain(`getAll('${name}')`);
        expect(ziel.params.files[0].accept).toEqual(expect.arrayContaining(['application/json', '.json']));
        expect(worker).toContain(`const EINGANG = '${EINGANG}'`);
        expect(worker).toContain(`'./${EINGANG_ANKER}'`);
        /* Ein Update räumt alle Zwischenspeicher mit diesem Anfang weg. */
        expect(EINGANG.startsWith('einkaufsfuchs-')).toBe(false);
    });
});
