/**
 * Geteiltes empfangen – im Browser, mit echtem Service Worker.
 *
 * Das Teilen-Menü selbst gehört Android und lässt sich hier nicht öffnen.
 * Nachgestellt wird genau das, was es auslöst: eine Navigation per POST auf
 * die Adresse aus dem Manifest. Der Empfang läuft bei abgeschaltetem Netz;
 * das beweist, dass die Datei das Gerät dabei nicht verlässt. Der zweite Teil prüft, dass auf dem iPhone
 * alles beim Alten bleibt.
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium, devices } from 'playwright';
import { warteBis } from './warten.mjs';
const url = 'http://localhost:8141/';
const server = spawn(process.execPath, ['tools/server.mjs'], { env: { ...process.env, PORT: '8141' }, stdio: 'ignore' });
let browser, checks = 0;
const ok = (bedingung, satz) => { assert.ok(bedingung, satz); console.log('✓ ' + satz); checks++; };
const errors = [];

async function starten(geraet) {
    const kontext = await browser.newContext({ ...devices[geraet], permissions: ['clipboard-read', 'clipboard-write'] });
    const p = await kontext.newPage();
    p.on('pageerror', e => errors.push(String(e)));
    p.on('console', m => { if (m.type() === 'error' && !m.location().url.endsWith('/gibt-es-nicht')) errors.push(`${m.text()} ${m.location().url}`); });
    await p.goto(url, { waitUntil: 'networkidle' });
    await bereit(p);
    await warteBis(p, () => Boolean(navigator.serviceWorker.controller), 'Service Worker aktiv');
    return p;
}
const bereit = p => warteBis(p, async () => (await import('./src/zustand.js')).zustand.bereit, 'App geladen');
const dialog = p => p.getByRole('dialog').textContent();

/** Wie Android: von außen per POST, als Datei und/oder Text. */
async function teilen(p, { datei, name = 'foxi-angebote.json', mimeType = 'application/json', text } = {}) {
    await p.goto('about:blank');
    await p.setContent(`<form method="post" enctype="multipart/form-data" action="${url}teilen"><input type="file" name="datei"><textarea name="text"></textarea></form>`);
    if (datei === undefined) await p.evaluate(() => document.querySelector('input').remove());
    else await p.locator('input').setInputFiles({ name, mimeType, buffer: Buffer.from(datei) });
    if (text === undefined) await p.evaluate(() => document.querySelector('textarea').remove());
    else await p.locator('textarea').fill(text);
    await Promise.all([p.waitForURL(u => u.href.startsWith(url)), p.evaluate(() => document.querySelector('form').submit())]);
    await bereit(p);
}

try {
    for (let i = 0; i < 50; i++) { try { await fetch(url); break; } catch { await new Promise(r => setTimeout(r, 100)); } }
    ok((await fetch(`${url}teilen`)).status === 404, 'Auf dem Server gibt es keine Empfangsadresse');
    browser = await chromium.launch(process.env.FOXI_CHROMIUM ? { executablePath: process.env.FOXI_CHROMIUM } : {});

    const p = await starten('Pixel 7');
    const cdp = await p.context().newCDPSession(p);
    const manifest = await cdp.send('Page.getAppManifest');
    ok(manifest.errors.length === 0, 'Chromium liest das Manifest ohne Beanstandung');
    ok(manifest.manifest?.shareTarget?.action === `${url}teilen`, 'Chromium erkennt EinkaufsFuchs als Empfänger');

    const ergebnis = await p.evaluate(async () => {
        const z = await import('./src/zustand.js'), a = await import('./src/ui/angebote.js');
        await z.marktSpeichern({ id: 'm1', haendler: 'REWE', markt: 'Weg 1, 45136 Essen', angebotsseite: 'https://www.rewe.de/angebote/' });
        await z.aufListeSetzen('milch');
        const tag = new Date().toLocaleDateString('sv-SE');
        return { typ: 'foxi-angebote', version: 3, demo: false, profilId: 'foxi-persoenlich', erzeugt: new Date().toISOString(),
            profilStand: a.persoenlichesRechercheprofil().profilStand, angebote: [{ artikelId: 'milch', artikelName: 'Milch', haendler: 'REWE',
                markt: 'Weg 1, 45136 Essen', produkt: 'Milch', preis: 0.99, waehrung: 'EUR', menge: '1 l', grundpreis: '0,99 €/l', gueltigVon: tag,
                gueltigBis: tag, treffer: 'genau', hinweis: '', quelle: 'https://www.rewe.de/angebote/' }] };
    });
    const neu = (werte = {}) => JSON.stringify({ ...ergebnis, erzeugt: new Date().toISOString(), ...werte });
    const anzahl = () => p.evaluate(async () => (await import('./src/zustand.js')).angebotsergebnis()?.angebote.length ?? 0);

    await p.context().setOffline(true);
    ok(await p.evaluate(() => fetch('./gibt-es-nicht').then(() => false, () => true)), 'Das Netz ist für die nächsten Prüfungen wirklich aus');
    await teilen(p, { datei: neu() });
    await p.getByRole('dialog').waitFor();
    ok((await dialog(p)).includes('1 passende Angebote gefunden'), 'Geteilte Datei ist ohne weiteren Tipp und ohne Netz übernommen');
    ok(p.url() === url, 'Die Adresse bleibt sauber');
    ok(!await p.evaluate(() => caches.has('foxi-eingang')), 'Der Eingang ist danach leer');
    await p.getByRole('button', { name: 'Fertig', exact: true }).click();
    ok(await p.locator('.karte-angebot').count() === 1, 'Das Angebot steht am Artikel');
    await p.reload({ waitUntil: 'networkidle' }); await bereit(p);
    ok(await p.getByRole('dialog').count() === 0, 'Neu laden übernimmt nicht noch einmal');

    await teilen(p, { text: `Hier ist dein Ergebnis:\n${neu({ angebote: [] })}\nViel Erfolg!` });
    await p.getByRole('dialog').waitFor();
    ok(await anzahl() === 0, 'Geteilter Chattext geht auch');
    await p.context().setOffline(false);

    const { profilStand, ...ohneStand } = ergebnis;
    await teilen(p, { datei: JSON.stringify({ ...ohneStand, erzeugt: new Date().toISOString() }) });
    await p.getByRole('dialog').waitFor();
    ok(Boolean(profilStand) && await anzahl() === 0, 'Ein Ergebnis ohne erkennbare Herkunft fragt erst nach');
    await p.getByRole('button', { name: 'Angebote übernehmen', exact: true }).click();
    await p.getByRole('button', { name: 'Fertig', exact: true }).click();
    ok(await anzahl() === 1, 'Nach der Bestätigung wird es übernommen');

    await teilen(p, { name: 'foxi-maerkte.json', datei: JSON.stringify({ typ: 'foxi-maerkte', version: 1, erzeugt: new Date().toISOString(), maerkte: [{ haendler: 'Lidl',
        adresse: 'Weg 2', plz: '45136', ort: 'Essen', marktseite: 'https://www.lidl.de/', angebotsseite: '', status: 'vollstaendig', grund: '', geprueftAm: new Date().toISOString().slice(0, 10) }] }) });
    await p.getByRole('dialog').waitFor();
    ok((await dialog(p)).includes('Lidl') && !await p.locator('.filialen-vorschlaege input').isChecked(), 'Filialvorschläge warten auf die eigene Auswahl');

    await teilen(p, { name: 'liste.json', mimeType: 'text/plain', datei: JSON.stringify({ typ: 'foxi-liste', version: 1, artikel: [{ id: 'eier', name: 'Eier', kategorie: 'kuehlregal', menge: '' }] }) });
    await p.getByRole('dialog').waitFor();
    ok(await p.evaluate(async () => !(await import('./src/zustand.js')).zustand.liste.has('eier')), 'Eine geteilte Einkaufsliste wird nicht ungefragt übernommen');

    for (const [fall, inhalt] of [['Fremder Text', { text: 'Hallo' }], ['Kaputte Datei', { datei: '{kaputt' }], ['Riesendatei', { datei: 'x'.repeat(3 * 1024 * 1024) }], ['Leere Freigabe', {}]]) {
        await teilen(p, inhalt);
        await p.getByText('Darin steckt kein Ergebnis').waitFor();
        ok(await anzahl() === 1, `${fall}: verständliche Meldung, nichts verändert`);
    }
    await p.evaluate(async () => (await import('./src/ui/angebote.js')).zeigeAngebotsEinfuehrung());
    ok((await dialog(p)).includes('in der KI-App teilen und EinkaufsFuchs wählen'), 'Android: Die Anleitung nennt den neuen Weg');

    /* iPhone: dieselben Knöpfe, dieselben Texte, derselbe Aufruf wie vorher. */
    const i = await starten('iPhone 13');
    const geteilt = await i.evaluate(async () => {
        const z = await import('./src/zustand.js'), a = await import('./src/ui/angebote.js');
        await z.marktSpeichern({ id: 'm1', haendler: 'REWE', markt: 'Weg 1, 45136 Essen', angebotsseite: 'https://www.rewe.de/angebote/' });
        const aufrufe = [], ohneZeit = s => s.replace(/"erzeugt": "[^"]+"/g, '');
        Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
        Object.defineProperty(navigator, 'share', { configurable: true, value: async d => { aufrufe.push(d); } });
        const fertig = a.rechercheAuftragSenden();
        /* Safari öffnet das Menü nur unmittelbar im Fingertipp, also vor dem ersten `await`. */
        const sofort = aufrufe.length; await fertig;
        const auftrag = aufrufe[0];
        aufrufe.length = 0;
        Object.defineProperty(navigator, 'share', { configurable: true, value: async () => { throw new DOMException('x', 'NotAllowedError'); } });
        await a.rechercheAuftragSenden();
        a.zeigeAngebotsEinfuehrung();
        return { sofort, felder: Object.keys(auftrag), gleich: ohneZeit(auftrag.text) === ohneZeit(await navigator.clipboard.readText()) };
    });
    ok(geteilt.sofort === 1, 'iPhone: Das Teilen-Menü öffnet sich direkt im Fingertipp');
    ok(geteilt.felder.join() === 'text', 'iPhone: Übergeben wird reiner Text');
    ok(geteilt.gleich, 'iPhone: Geht das Menü nicht auf, liegt derselbe Auftrag in der Zwischenablage');
    const anleitung = await dialog(i);
    ok(anleitung.includes('Der Assistent liefert möglichst eine EinkaufsFuchs-Datei') && !anleitung.includes('EinkaufsFuchs wählen'), 'iPhone: Die Anleitung ist unverändert');
    for (const name of ['Aus Zwischenablage übernehmen', 'Ergebnisdatei auswählen']) ok(await i.getByRole('dialog').getByRole('button', { name, exact: true }).count() === 1, `iPhone: „${name}“ ist da`);

    ok(errors.length === 0, 'Keine JavaScript- oder CSP-Fehler: ' + errors.join(' | '));
    console.log(`${checks}/${checks} Eingangs-Prüfungen bestanden.`);
} finally {
    await browser?.close();
    server.kill();
}
