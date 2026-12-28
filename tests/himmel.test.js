import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { DESKTOP_ABFRAGE } from '../src/ui/schale.js';
import { t } from '../src/texte.js';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const lies = (pfad) => readFileSync(join(wurzel, pfad), 'utf8').replace(/\r\n/g, '\n');

function helligkeit(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => {
        const x = parseInt(hex.slice(i, i + 2), 16) / 255;
        return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function kontrast(a, b) {
    const [hell, dunkel] = [helligkeit(a), helligkeit(b)].sort((x, y) => y - x);
    return (hell + 0.05) / (dunkel + 0.05);
}

describe('Fuchs-Himmel', () => {
    it('liegt für den Laden ohne Netz im Zwischenspeicher', () => {
        const worker = lies('sw.js');
        expect(worker).toContain("'src/himmel.js'");
        expect(worker).toContain("'src/styles/himmel.css'");
        expect(lies('index.html')).toContain('src/styles/himmel.css');
    });

    it('bleibt CSP-rein und fängt keine Tipps ab', () => {
        const code = lies('src/himmel.js').replace(/\/\*[\s\S]*?\*\//g, '');
        expect(code).not.toMatch(/\.style\.|innerHTML/);
        expect(lies('src/styles/himmel.css')).toMatch(/\.fh-sky \{[^}]*pointer-events: none/);
    });

    it('nutzt am Schreibtisch dieselbe Abfrage wie die App und lässt sich ausschalten', () => {
        const css = lies('src/styles/himmel.css');
        expect(css).toContain(`@media ${DESKTOP_ABFRAGE} {`);
        expect(css).toContain('.fh-sky.fh-aus');
        expect(t('farbwelt.himmelAus')).toContain('ausschalten');
        expect(t('farbwelt.himmelAn')).toContain('einschalten');
    });
});

describe('Lesbarkeit der Farbwelten', () => {
    const [tag, nacht] = lies('src/styles/farben.css').split(':root[data-theme="night"] {');
    const wert = (block, name) => block.match(new RegExp(`${name}: (#[0-9a-f]{6});`))[1];

    it('hält Schrift auf kleinen Flächen und Meldungen über 4,5 : 1', () => {
        for (const block of [tag, nacht]) {
            expect(kontrast(wert(block, '--ef-flaeche'), wert(block, '--ef-flaeche-ink'))).toBeGreaterThan(4.5);
            expect(kontrast(wert(block, '--ef-meldung'), wert(block, '--ef-meldung-ink'))).toBeGreaterThan(4.5);
            expect(kontrast(wert(block, '--ef-meldung'), wert(block, '--ef-meldung-knopf'))).toBeGreaterThan(4.5);
        }
    });

    it('trägt weiße Schrift auf jeder Farbe des Verlaufs', () => {
        for (const block of [tag, nacht]) {
            const verlauf = block.match(/--ef-verlauf: ([^;]+);/)[1];
            for (const farbe of verlauf.match(/#[0-9a-f]{6}/g)) {
                expect(kontrast(farbe, '#ffffff')).toBeGreaterThan(4.5);
            }
        }
    });

    it('startet und wechselt mit derselben Nachtfarbe in der Browserleiste', () => {
        const grund = wert(nacht, '--color-bg');
        expect(lies('src/theme-boot.js')).toContain(grund);
        expect(lies('src/farbwelt.js')).toContain(grund);
    });
});
